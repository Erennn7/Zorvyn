const errorHandler = (err, _req, res, _next) => {
  console.error(`[ERROR] ${err.name}: ${err.message}`);

  if (err.name === 'ApiError') return res.status(err.statusCode).json({ success: false, message: err.message });
  if (err.code === 'P2002') return res.status(409).json({ success: false, message: `Duplicate value for: ${err.meta?.target?.join(', ') || 'field'}` });
  if (err.code === 'P2025') return res.status(404).json({ success: false, message: 'Record not found' });

  return res.status(500).json({ success: false, message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message });
};

export default errorHandler;
