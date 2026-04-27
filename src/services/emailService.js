const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOtpEmail = async (toEmail, otp, userName) => {
  await transporter.sendMail({
    from: `"AdVantage Gen" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: 'Password Reset OTP — AdVantage Gen',
    html: `
      <div style="max-width:480px;margin:40px auto;font-family:Arial,sans-serif;">
        <div style="background:linear-gradient(135deg,#f97316,#dc2626);padding:32px;text-align:center;border-radius:16px 16px 0 0;">
          <h1 style="margin:0;color:#fff;font-size:24px;">⚡ AdVantage Gen</h1>
          <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">AI Ad Creative Generator</p>
        </div>
        <div style="background:#fff;padding:40px;border:1px solid #e2e8f0;border-radius:0 0 16px 16px;">
          <h2 style="margin:0 0 8px;color:#1e293b;">Reset Your Password</h2>
          <p style="color:#64748b;margin:0 0 24px;">
            Hi ${userName}, use the OTP below to reset your password. It expires in <strong>10 minutes</strong>.
          </p>
          <div style="background:#fff7ed;border:2px dashed #f97316;border-radius:12px;padding:24px;text-align:center;margin-bottom:24px;">
            <p style="margin:0 0 8px;color:#9a3412;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:2px;">Your OTP Code</p>
            <p style="margin:0;font-size:48px;font-weight:800;color:#f97316;letter-spacing:16px;">${otp}</p>
          </div>
          <p style="color:#94a3b8;font-size:13px;text-align:center;margin:0;">
            If you didn't request this, you can safely ignore this email.
          </p>
        </div>
      </div>
    `,
  });
};

module.exports = { sendOtpEmail };
