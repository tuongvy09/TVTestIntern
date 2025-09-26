const User = require('../models/user');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const sendEmail = require('../services/emailService');

exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email đã được sử dụng' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      email,
      password: hashedPassword,
      isActive: false,
    });

    const activationToken = jwt.sign(
      { id: newUser._id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const activationLink = `${process.env.CLIENT_URL}/activate/${activationToken}`;

    await sendEmail({
      to: email,
      subject: 'Kích hoạt tài khoản của bạn',
      html: `
        <h2>Chào mừng bạn!</h2>
        <p>Click link để kích hoạt tài khoản:</p>
        <a href="${activationLink}" target="_blank">Kích hoạt tài khoản</a>
        <p>Link hết hạn sau 24h.</p>
      `,
    });

    res.status(201).json({
      message: 'Đăng ký thành công! Vui lòng kiểm tra email để kích hoạt tài khoản.',
    });

  } catch (err) {
    console.error('Lỗi Register:', err.message);
    res.status(500).json({ error: 'Lỗi server, vui lòng thử lại sau.' });
  }
};

exports.activateAccount = async (req, res) => {
  try {
    const { token } = req.params;

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(400).json({ error: 'Người dùng không tồn tại' });
    }

    if (user.isActive) {
      return res.status(400).json({ error: 'Tài khoản đã được kích hoạt' });
    }

    user.isActive = true;
    await user.save();

    return res.status(200).json({ message: 'Kích hoạt tài khoản thành công!' });
  } catch (err) {
    console.error('Lỗi Activate:', err.message);
    return res.status(400).json({ error: 'Token không hợp lệ hoặc đã hết hạn' });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: 'Email hoặc mật khẩu không đúng' });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: 'Tài khoản chưa được kích hoạt' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Email hoặc mật khẩu không đúng' });
    }

    const payload = { id: user._id, email: user.email };
    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

    res.status(200).json({
      message: 'Đăng nhập thành công',
      user: {
        id: user._id,
        email: user.email,
        isActive: user.isActive,
      },
      accessToken,
      refreshToken,
    });

  } catch (err) {
    console.error('Lỗi Login:', err.message);
    res.status(500).json({ error: 'Lỗi server, vui lòng thử lại sau.' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}, "email isActive createdAt").sort({ createdAt: -1 });
    res.status(200).json({ success: true, users });
  } catch (error) {
    console.error("Lỗi lấy danh sách người dùng:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};