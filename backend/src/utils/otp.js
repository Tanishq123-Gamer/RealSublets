// Generate a 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Check if OTP is valid (not expired)
const isOTPValid = (otpExpires) => {
  if (!otpExpires) return false;
  return new Date() < new Date(otpExpires);
};

// Set OTP expiration (10 minutes from now)
const setOTPExpiration = () => {
  const expiration = new Date();
  expiration.setMinutes(expiration.getMinutes() + 10); // 10 minutes expiration
  return expiration;
};

module.exports = {
  generateOTP,
  isOTPValid,
  setOTPExpiration
};