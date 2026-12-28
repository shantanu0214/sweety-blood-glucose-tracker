const { z } = require('zod');
const env = require('../config/env');
const SLOTS = require('../utils/slots');
const { today, isRealDate } = require('../utils/dates');

const email = z.string('Email is required').trim().toLowerCase()
  .pipe(z.email('Enter a valid email').max(255, 'Email is too long'));

const password = z.string('Password is required')
  .refine((p) => Buffer.byteLength(p) >= 8 && Buffer.byteLength(p) <= 72,
    'Password must be 8 to 72 bytes');

const date = z.string('Date is required')
  .regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'Date must be YYYY-MM-DD', abort: true })
  .refine((d) => isRealDate(d) && d >= '1900-01-01', { error: 'Invalid date', abort: true })
  .refine((d) => d <= today(env.timezone), 'Future dates are not allowed');

const VALUE_MESSAGE = 'Value must be a whole number from 40 to 600';

module.exports = {
  register: z.object({
    name: z.string('Name is required').trim().min(1, 'Name is required').max(100, 'Name is too long')
      .refine((n) => !n.includes('\u0000'), 'Name contains invalid characters'),
    email,
    password,
  }),
  login: z.object({ email, password: z.string('Password is required').min(1, 'Password is required') }),
  reading: z.object({
    date,
    slot: z.enum(SLOTS, `Slot must be one of: ${SLOTS.join(', ')}`),
    value: z.number(VALUE_MESSAGE).int(VALUE_MESSAGE).min(40, VALUE_MESSAGE).max(600, VALUE_MESSAGE),
  }),
  readingId: z.object({
    id: z.string().regex(/^\d{1,9}$/, 'Invalid reading id').transform(Number),
  }),
  range: z.object({ from: date.optional(), to: date.optional() })
    .refine((q) => !q.from || !q.to || q.from <= q.to,
      { error: '"from" must not be after "to"', path: ['from'] }),
  daily: z.object({ date: date.optional() }),
};
