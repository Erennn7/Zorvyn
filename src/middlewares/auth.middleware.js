import jwt from 'jsonwebtoken';
import config from '../config.js';
import prisma from '../utils/prisma.js';
import ApiError from '../utils/apiError.js';

const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Missing or malformed authorization header');
    }

    const token = authHeader.split(' ')[1];
    const { userId } = jwt.verify(token, config.jwt.secret);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
    });

    if (!user) throw ApiError.unauthorized('User not found');
    if (user.status === 'inactive') throw ApiError.forbidden('Account is inactive. Contact an administrator.');

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') return next(ApiError.unauthorized('Invalid token'));
    if (err.name === 'TokenExpiredError') return next(ApiError.unauthorized('Token expired'));
    next(err);
  }
};

export default authenticate;
