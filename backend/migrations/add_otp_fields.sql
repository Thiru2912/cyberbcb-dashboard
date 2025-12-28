-- Add OTP fields to users table
ALTER TABLE users
ADD otp VARCHAR(6),
ADD otp_expiry DATETIME;
