import ApiError from '../utils/apiError.js';

const authorize = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) return next(ApiError.unauthorized('Authentication required'));
  if (!allowedRoles.includes(req.user.role)) {
    return next(ApiError.forbidden(`Role '${req.user.role}' is not authorized to access this resource`));
  }
  next();
};

export default authorize;
