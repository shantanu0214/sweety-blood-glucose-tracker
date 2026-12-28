const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });

const url = process.env.TEST_DATABASE_URL;
// Tests truncate tables, so never allow a non-test database
if (!url || !new URL(url).pathname.endsWith('_test')) {
  throw new Error('Set TEST_DATABASE_URL to a database whose name ends in _test');
}
Object.assign(process.env, {
  DATABASE_URL: url,
  JWT_SECRET: 'test-secret-test-secret-test-secret-123',
  BCRYPT_ROUNDS: '4',
  APP_TIMEZONE: 'Asia/Kolkata',
});
