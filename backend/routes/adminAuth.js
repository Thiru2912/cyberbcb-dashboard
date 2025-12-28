const express = require("express");
const bcrypt = require("bcrypt");
const db = require("../db");
const sendOtpEmail = require("../utils/mailer");
const { consoleOtp } = require("../utils/otp-delivery");

const router = express.Router();

/* ---------------- ADMIN SIGNUP ---------------- */
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields required" });
  }

  // Check if user already exists
  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Signup failed" });
      }

      if (result.length > 0) {
        return res.status(409).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
        [name, email, hashedPassword],
        (err) => {
          if (err) {
            return res.status(500).json({ message: "Signup failed" });
          }
          res.status(201).json({ message: "Signup successful" });
        }
      );
    }
  );
});

/* ---------------- ADMIN LOGIN (with OTP) ---------------- */
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    async (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Server error" });
      }

      if (result.length === 0) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const user = result[0];
      const isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Generate OTP and send email
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiry = new Date(Date.now() + 5 * 60 * 1000);

      db.query(
        "UPDATE users SET otp = ?, otp_expiry = ? WHERE email = ?",
        [otp, expiry, email],
        async (err) => {
          if (err) {
            return res.status(500).json({ message: "Failed to generate OTP" });
          }

          try {
            // Send OTP via both email and console
            consoleOtp(email, otp);
            await sendOtpEmail(email, otp);
            
            res.json({
              message: "OTP sent to registered email",
              email,
            });
          } catch (err) {
            // Still respond with success even if email fails, but log error
            consoleOtp(email, otp);
            console.error("Email sending failed:", err);
            res.json({
              message: "OTP sent to registered email",
              email,
            });
          }
        }
      );
    }
  );
});

/* ---------------- VERIFY OTP ---------------- */
router.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ message: "Email and OTP required" });
  }

  db.query(
    "SELECT * FROM users WHERE email = ?",
    [email],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Server error" });
      }

      if (result.length === 0) {
        return res.status(401).json({ message: "User not found" });
      }

      const user = result[0];

      // Check if OTP matches and is not expired
      if (user.otp !== otp) {
        return res.status(401).json({ message: "Invalid OTP" });
      }

      if (new Date() > new Date(user.otp_expiry)) {
        return res.status(401).json({ message: "OTP expired" });
      }

      // Clear OTP after successful verification
      db.query(
        "UPDATE users SET otp = NULL, otp_expiry = NULL WHERE email = ?",
        [email],
        (err) => {
          if (err) {
            return res.status(500).json({ message: "Server error" });
          }
          res.json({
            message: "OTP verified successfully",
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
            },
          });
        }
      );
    }
  );
});

module.exports = router;

