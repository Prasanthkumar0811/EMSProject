import jwt from 'jsonwebtoken';

const generateRefreshToken = (user) => {
    const payload = {
        userId: user._id,
        role: user.role
    };

    const token = jwt.sign(
        payload,
        process.env.JWT_REFRESH_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN
        }
    );

    return token;
};

export default generateRefreshToken;