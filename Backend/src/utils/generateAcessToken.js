import jwt from 'jsonwebtoken';

const generateAccessToken = (user) => {
    const payload = {
        userId: user._id,
        role: user.role,
        tokenVersion: user.tokenVersion
    };

    const token = jwt.sign(
        payload,
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN
        }
    );

    return token;
};

export default generateAccessToken;