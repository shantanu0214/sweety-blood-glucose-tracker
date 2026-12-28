const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env'), quiet: true });

for (const key of ['DATABASE_URL', 'JWT_SECRET']) {
  if (!process.env[key]) throw new Error(`Missing environment variable: ${key}`);
}
if (process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters');
}

const timezone = process.env.APP_TIMEZONE || 'Asia/Kolkata';
new Intl.DateTimeFormat('en-CA', { timeZone: timezone }); // throws if invalid

module.exports = {
  port: Number(process.env.PORT) || 5000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 12,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  timezone,
};
