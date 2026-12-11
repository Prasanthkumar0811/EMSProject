import crypto from 'node:crypto';

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

// Random token for an email link: send `token` to the user, store `hashedToken`.
const generateHashedToken = (ttlMs) => {
  const token = crypto.randomBytes(32).toString('hex');
  return {
    token,
    hashedToken: hashToken(token),
    expires: new Date(Date.now() + ttlMs)
  };
};

// Invitation token, valid for 24 hours
const generateInvitationToken = () => {
  const { token, hashedToken, expires } = generateHashedToken(24 * 60 * 60 * 1000);
  return {
    invitationToken: token,
    hashedToken,
    invitationExpires: expires
  };
};

export { hashToken, generateHashedToken };
export default generateInvitationToken;
