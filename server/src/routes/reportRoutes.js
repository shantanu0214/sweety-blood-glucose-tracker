const router = require('express').Router();
const controller = require('../controllers/reportController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const schemas = require('../validators/schemas');

router.use(auth);
router.get('/daily', validate(schemas.daily, 'query'), controller.daily);
router.get('/month-to-date', controller.monthToDate);
router.get('/previous-month', controller.previousMonth);

module.exports = router;
