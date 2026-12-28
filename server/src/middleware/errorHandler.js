const AppError = require('../utils/errors');

const DUPLICATES = {
  uq_users_email: ['EMAIL_TAKEN', 'An account with this email already exists'],
  uq_user_date_slot: ['DUPLICATE_READING', 'A reading already exists for this date and slot'],
};

const send = (res, status, code, message, fields) =>
  res.status(status).json({ error: { code, message, ...(fields && { fields }) } });

// Express identifies an error handler by its four arguments
module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof AppError) return send(res, err.status, err.code, err.message, err.fields);
  if (err.code === '23505' && DUPLICATES[err.constraint]) {
    return send(res, 409, ...DUPLICATES[err.constraint]);
  }
  // Token belongs to an account that no longer exists
  if (err.code === '23503') return send(res, 401, 'UNAUTHORIZED', 'Account not found');
  if (err.type && err.status < 500) return send(res, err.status, 'BAD_REQUEST', 'Invalid request body');
  console.error(err);
  return send(res, 500, 'INTERNAL_ERROR', 'Something went wrong');
};
