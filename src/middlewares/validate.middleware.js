const validate = (schemas) => (req, res, next) => {
  const errors = [];

  for (const [key, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[key]);
    if (!result.success) {
      errors.push(...result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })));
    } else if (key === 'query') {
      Object.defineProperty(req, 'query', { value: result.data, writable: true, configurable: true });
    } else {
      req[key] = result.data;
    }
  }

  if (errors.length) return res.status(400).json({ success: false, message: 'Validation failed', errors });
  next();
};

export default validate;
