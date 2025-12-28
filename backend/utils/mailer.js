require("dotenv").config();
const nodemailer = require("nodemailer");

// Only create transporter if email credentials are provided
let transporter = null;
if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

const sendOtpEmail = async (toEmail, otp) => {
  // If email credentials are not configured, skip email sending
  if (!transporter) {
    console.log(`\n⚠️  Email not configured. OTP for ${toEmail}: ${otp}\n`);
    return;
  }

  try {
    await transporter.sendMail({
      from: `"Admin Portal" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: "Your Login OTP",
      html: `
        <h3>OTP Verification</h3>
        <p>Your OTP for admin login is:</p>
        <h2>${otp}</h2>
        <p>This OTP is valid for 5 minutes.</p>
      `,
    });
    console.log(`✅ OTP email sent to ${toEmail}`);
  } catch (error) {
    console.error("❌ Email sending failed:", error.message);
    console.log(`\n⚠️  OTP for ${toEmail}: ${otp}\n`);
    // Don't throw error, just log it - OTP is still shown in console
  }
};

module.exports = sendOtpEmail;
