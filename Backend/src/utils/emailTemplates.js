const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const invitationEmail = ({ name, token }) => {
  const link = `${process.env.FRONTEND_URL}/accept-invitation?token=${token}`;
  return {
    subject: 'Welcome to EMS - Accept Your Invitation',
    html: `
      <h2>Welcome to our Employee Management System!</h2>
      <p>Hello ${escapeHtml(name)},</p>
      <p>Your employee account has been created.</p>
      <p>Please click the link below to set your password:</p>
      <a href="${link}">Accept Invitation</a>
      <p>This invitation expires in 24 hours.</p>
    `
  };
};

const resetPasswordEmail = ({ name, token }) => {
  const link = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  return {
    subject: 'EMS - Reset Your Password',
    html: `
      <p>Hello ${escapeHtml(name)},</p>
      <p>We received a request to reset your password.</p>
      <a href="${link}">Reset Password</a>
      <p>This link expires in 1 hour. If you did not request this, you can ignore this email.</p>
    `
  };
};

export { invitationEmail, resetPasswordEmail };
