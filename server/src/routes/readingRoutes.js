const router = require('express').Router();
const controller = require('../controllers/readingController');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const schemas = require('../validators/schemas');

const id = validate(schemas.readingId, 'params');
const body = validate(schemas.reading);

router.use(auth);
router.get('/', validate(schemas.range, 'query'), controller.list);
router.post('/', body, controller.create);
router.get('/:id', id, controller.getOne);
router.put('/:id', id, body, controller.update);
router.delete('/:id', id, controller.remove);

module.exports = router;
