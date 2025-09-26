const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, html }) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_EMAIL,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"TuongVy" <${process.env.SMTP_EMAIL}>`,
      to,
      subject,
      html,
    });

    console.log(`📧 Email đã gửi tới: ${to}`);
  } catch (error) {
    console.error('Lỗi gửi email:', error.message);
    throw new Error('Không thể gửi email');
  }
};

module.exports = sendEmail;
