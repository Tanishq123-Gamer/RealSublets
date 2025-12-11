const { User } = require('../models');
const { hashPassword, comparePasswords, generateToken } = require('../utils/auth');
const { generateOTP, setOTPExpiration } = require('../utils/otp');
const { sendOTPEmail } = require('../utils/email');

const register = async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Generate OTP for email verification
    const otp = generateOTP();
    const otpExpires = setOTPExpiration();

    // Create user with OTP
    const user = await User.create({
      id: `user-${Date.now()}`,
      email,
      name,
      role,
      password: hashedPassword,
      otp,
      otpExpires
    });

    // Send OTP email
    await sendOTPEmail(email, otp);

    // Generate token
    const token = generateToken(user);

    // Return user without password
    const userResponse = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      verified: user.verified,
      createdAt: user.createdAt
    };

    res.status(201).json({ user: userResponse, token });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Check password
    const isValidPassword = await comparePasswords(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if user has verified their email (except for admin accounts)
    if (!user.verified && user.role !== 'admin') {
      return res.status(401).json({ error: 'Please verify your email before logging in' });
    }
    
    // Auto-verify admin accounts if they somehow aren't verified
    if (user.role === 'admin' && !user.verified) {
      user.verified = true;
      await user.save();
    }

    // Generate token
    const token = generateToken(user);

    // Return user without password
    const userResponse = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      verified: user.verified,
      createdAt: user.createdAt
    };

    res.json({ user: userResponse, token });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const userResponse = {
      id: req.user.id,
      email: req.user.email,
      name: req.user.name,
      role: req.user.role,
      verified: req.user.verified,
      createdAt: req.user.createdAt
    };
    res.json({ user: userResponse });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get user' });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { otp } = req.body;
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if user is already verified
    if (user.verified) {
      return res.json({ success: true, message: 'Email already verified' });
    }

    // Check if OTP is provided
    if (!otp) {
      return res.status(400).json({ error: 'OTP is required' });
    }

    // Check if OTP is valid and not expired
    if (user.otp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    if (!user.otpExpires || new Date() > new Date(user.otpExpires)) {
      return res.status(400).json({ error: 'OTP has expired' });
    }

    // Mark user as verified and clear OTP
    user.verified = true;
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to verify email' });
  }
};

const resendOTP = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if user is already verified
    if (user.verified) {
      return res.json({ success: true, message: 'Email already verified' });
    }

    // Check if there's already a valid OTP
    const { isOTPValid } = require('../utils/otp');
    if (user.otp && user.otpExpires && isOTPValid(user.otpExpires)) {
      return res.json({ success: true, message: 'OTP is still valid. Please check your email.' });
    }

    // Generate new OTP
    const otp = generateOTP();
    const otpExpires = setOTPExpiration();

    // Update user with new OTP
    user.otp = otp;
    user.otpExpires = otpExpires;
    await user.save();

    // Send OTP email
    await sendOTPEmail(user.email, otp);

    res.json({ success: true, message: 'OTP resent successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to resend OTP' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    // Implementation would go here
    res.json({ message: 'If email exists, password reset instructions have been sent' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process request' });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    // Find user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check current password
    const isValidPassword = await comparePasswords(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedNewPassword = await hashPassword(newPassword);

    // Update password
    user.password = hashedNewPassword;
    await user.save();

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to change password' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    const userId = req.user.id;

    // Validate input
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Name is required' });
    }

    // Find user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update name
    user.name = name.trim();
    await user.save();

    // Return updated user (excluding password)
    const userResponse = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      verified: user.verified,
      createdAt: user.createdAt
    };

    res.json({ user: userResponse, message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

module.exports = {
  register,
  login,
  getCurrentUser,
  verifyEmail,
  resendOTP,
  forgotPassword,
  changePassword,
  updateProfile
};