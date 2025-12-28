// Alternative OTP delivery methods

// 1. Console OTP (for development/testing)
const consoleOtp = (email, otp) => {
  console.log(`\n=== OTP FOR ${email} ===`);
  console.log(`Your OTP is: ${otp}`);
  console.log(`========================\n`);
};

// 2. SMS OTP (using Twilio)
const smsOtp = async (phone, otp) => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioNumber = process.env.TWILIO_PHONE_NUMBER;
  
  const client = require('twilio')(accountSid, authToken);
  
  await client.messages.create({
    body: `Your OTP is: ${otp}`,
    from: twilioNumber,
    to: phone
  });
};

// 3. In-app OTP (display in UI)
const inAppOtp = (otp) => {
  // Return OTP to frontend for display
  return { otp, message: "OTP generated successfully" };
};

// 4. WhatsApp OTP (using Twilio WhatsApp)
const whatsappOtp = async (phone, otp) => {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  
  const client = require('twilio')(accountSid, authToken);
  
  await client.messages.create({
    body: `Your OTP is: ${otp}`,
    from: 'whatsapp:+14155238886',
    to: `whatsapp:${phone}`
  });
};

module.exports = {
  consoleOtp,
  smsOtp,
  inAppOtp,
  whatsappOtp
};
