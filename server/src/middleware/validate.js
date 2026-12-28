const AppError = require('../utils/errors');

// Parsed data goes to req.valid (req.query is read-only in Express 5)
module.exports = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const fields = {};
    for (const issue of result.error.issues) {
      fields[issue.path.join('.') || source] ??= issue.message;
    }
    throw new AppError(400, 'VALIDATION_ERROR', 'Invalid request', fields);
  }
  req.valid = { ...req.valid, [source]: result.data };
  next();
};
