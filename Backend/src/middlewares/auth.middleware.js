import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';

const authenticateUser = async(req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );
   

    const user=await User.findById(decoded.userId);
     if(!user || !user.isActive){
      return res.status(401).json({
        success:false,
        message:'Your account is Inactive or no longer exists'
      })
    }
    if (decoded.tokenVersion !== user.tokenVersion) {
  return res.status(401).json({
    success: false,
    message: 'Session expired. Please login again.'
  });
}
   

    req.user = decoded;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to perform this action'
      });
    }

    next();
  };
};

export {authenticateUser,authorizeRole};