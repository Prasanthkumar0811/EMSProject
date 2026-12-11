import {
  acceptInvitation,
  changePassword,
  forgotPassword,
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  resetPassword
} from '../services/auth.service.js';

const REFRESH_COOKIE = 'refreshToken';

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/auth'
});

const setRefreshCookie = (res, token) => {
  res.cookie(REFRESH_COOKIE, token, {
    ...cookieOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
};

const clearRefreshCookie = (res) => {
  res.clearCookie(REFRESH_COOKIE, cookieOptions());
};

const acceptInvitationController = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const result = await acceptInvitation({ token, password });

    res.status(200).json({ success: true, message: result.message });
  } catch (error) {
    next(error);
  }
};

const loginController = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, accessToken, refreshToken } = await loginUser({ email, password });

    setRefreshCookie(res, refreshToken);
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { user, accessToken }
    });
  } catch (error) {
    next(error);
  }
};

const refreshController = async (req, res, next) => {
  try {
    const refreshToken = req.cookies[REFRESH_COOKIE];

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token is required'
      });
    }

    const { user, accessToken, refreshToken: newRefreshToken } =
      await refreshAccessToken(refreshToken);

    setRefreshCookie(res, newRefreshToken);
    res.status(200).json({
      success: true,
      message: 'Access token refreshed successfully',
      data: { user, accessToken }
    });
  } catch (error) {
    clearRefreshCookie(res);
    next(error);
  }
};

const logoutController = async (req, res, next) => {
  try {
    await logoutUser(req.user.userId);

    clearRefreshCookie(res);
    res.status(200).json({ success: true, message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
};

const meController = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user.userId);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

const changePasswordController = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const { accessToken, refreshToken } =
      await changePassword(req.user.userId, { currentPassword, newPassword });

    setRefreshCookie(res, refreshToken);
    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
      data: { accessToken }
    });
  } catch (error) {
    next(error);
  }
};

const forgotPasswordController = async (req, res, next) => {
  try {
    await forgotPassword(req.body.email);
    res.status(200).json({
      success: true,
      message: 'If an account exists for this email, a reset link has been sent'
    });
  } catch (error) {
    next(error);
  }
};

const resetPasswordController = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    await resetPassword({ token, password });
    res.status(200).json({
      success: true,
      message: 'Password reset successfully. Please log in.'
    });
  } catch (error) {
    next(error);
  }
};

export {
  acceptInvitationController,
  loginController,
  refreshController,
  logoutController,
  meController,
  changePasswordController,
  forgotPasswordController,
  resetPasswordController
};
