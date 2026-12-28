const router = require('express').Router();
const controller = require('../controllers/authController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const schemas = require('../validators/schemas');

router.post('/register', validate(schemas.register), controller.register);
router.post('/login', validate(schemas.login), controller.login);
router.get('/me', auth, controller.me);

module.exports = router;
