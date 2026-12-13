export const validateRequest = (schemaFn) => {
  return (req, res, next) => {
    try {
      const errors = schemaFn(req.body);
      if (errors && errors.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors
        });
      }
      next();
    } catch (err) {
      next(err);
    }
  };
};

export const errorHandler = (err, req, res, next) => {
  console.error('[Error Handler]', err);
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
    code: err.code || 'SERVER_ERROR'
  });
};
