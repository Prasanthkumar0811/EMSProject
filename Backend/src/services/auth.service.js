import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import User from '../models/User.model.js';
import Employee from '../models/Employee.model.js';
import AppError from '../utils/AppError.js';
import generateAccessToken from '../utils/generateAcessToken.js';
import generateRefreshToken from '../utils/generateRefreshToken.js';
import hashRefreshToken from '../utils/hashRefreshToken.js';
import { hashToken, generateHashedToken } from '../utils/invitation.js';
import sendEmail from '../utils/sendEmail.js';
import { resetPasswordEmail } from '../utils/emailTemplates.js';

const MIN_PASSWORD_LENGTH = 8;

const validatePassword = (password) => {
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    throw new AppError(`Password must contain at least ${MIN_PASSWORD_LENGTH} characters`, 400);
  }
};

const normalizeEmail = (email) =>
  typeof email === 'string' ? email.toLowerCase().trim() : '';

// Public user shape sent to the frontend, with basic employee details if they exist
const buildUserProfile = async (user) => {
  const employee = await Employee.findOne({ user: user._id })
    .select('employeeId designation profileImage department')
    .populate('department', 'name');

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    employee: employee
      ? {
          id: employee._id,
          employeeId: employee.employeeId,
          designation: employee.designation,
          profileImage: employee.profileImage,
          department: employee.department
        }
      : null
  };
};

// Issue a new access/refresh token pair and store the refresh-token hash
const issueTokens = async (user) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  user.refreshToken = hashRefreshToken(refreshToken);
  await user.save();
  return { accessToken, refreshToken };
};

const acceptInvitation = async ({ token, password }) => {
  if (!token || !password) {
    throw new AppError('Token and password are required', 400);
  }
  validatePassword(password);

  const user = await User.findOne({ invitationToken: hashToken(token) })
    .select('+invitationToken +invitationExpires');

  if (!user) {
    throw new AppError('Invalid invitation token', 400);
  }
  if (user.isInvitationAccepted) {
    throw new AppError('Invitation already accepted', 400);
  }
  if (!user.invitationExpires || user.invitationExpires < new Date()) {
    throw new AppError('Invitation has expired. Please ask your administrator to resend it.', 400);
  }

  user.password = await bcrypt.hash(password, 12);
  user.isInvitationAccepted = true;
  user.invitationToken = null;
  user.invitationExpires = null;
  await user.save();

  return { message: 'Invitation accepted successfully' };
};

const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  const user = await User.findOne({ email: normalizeEmail(email) }).select('+password');

  if (!user || !user.password) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401);
  }
  if (!user.isActive) {
    throw new AppError('Your account is inactive', 403);
  }
  if (!user.isInvitationAccepted) {
    throw new AppError('Please accept your invitation first', 403);
  }

  const { accessToken, refreshToken } = await issueTokens(user);
  const profile = await buildUserProfile(user);

  return { user: profile, accessToken, refreshToken };
};

const refreshAccessToken = async (refreshToken) => {
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await User.findById(decoded.userId).select('+refreshToken');

  if (!user || !user.isActive || !user.isInvitationAccepted) {
    throw new AppError('Session is no longer valid', 401);
  }
  if (!user.refreshToken || user.refreshToken !== hashRefreshToken(refreshToken)) {
    throw new AppError('Invalid refresh token', 401);
  }

  const tokens = await issueTokens(user);
  const profile = await buildUserProfile(user);

  return { user: profile, ...tokens };
};

const logoutUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  user.refreshToken = null;
  user.tokenVersion += 1;
  await user.save();
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return buildUserProfile(user);
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  if (!currentPassword || !newPassword) {
    throw new AppError('Current password and new password are required', 400);
  }
  validatePassword(newPassword);

  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
  if (!isPasswordValid) {
    throw new AppError('Current password is incorrect', 400);
  }
  if (currentPassword === newPassword) {
    throw new AppError('New password must be different from the current password', 400);
  }

  user.password = await bcrypt.hash(newPassword, 12);
  // Log out every other session; this one gets fresh tokens below
  user.tokenVersion += 1;
  return issueTokens(user);
};

const forgotPassword = async (email) => {
  if (!email) {
    throw new AppError('Email is required', 400);
  }

  const user = await User.findOne({ email: normalizeEmail(email) });

  // Same response whether or not the account exists, so emails can't be probed
  if (!user || !user.isActive || !user.isInvitationAccepted) {
    return;
  }

  const { token, hashedToken, expires } = generateHashedToken(60 * 60 * 1000);
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = expires;
  await user.save();

  try {
    await sendEmail({ to: user.email, ...resetPasswordEmail({ name: user.name, token }) });
  } catch (error) {
    console.error('Reset password email failed:', error.message);
  }
};

const resetPassword = async ({ token, password }) => {
  if (!token || !password) {
    throw new AppError('Token and password are required', 400);
  }
  validatePassword(password);

  const user = await User.findOne({
    resetPasswordToken: hashToken(token),
    resetPasswordExpires: { $gt: new Date() }
  }).select('+resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new AppError('Reset link is invalid or has expired', 400);
  }

  user.password = await bcrypt.hash(password, 12);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  user.refreshToken = null;
  user.tokenVersion += 1;
  await user.save();
};

export {
  loginUser,
  acceptInvitation,
  refreshAccessToken,
  logoutUser,
  getCurrentUser,
  changePassword,
  forgotPassword,
  resetPassword
};
