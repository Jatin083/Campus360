const router = require('express').Router();
const { body } = require('express-validator');
const Department = require('../models/Department');
const User = require('../models/User');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const { CATEGORIES } = require('../config/constants');

// GET /api/departments - public, needed by the sign-up form
router.get('/', async (req, res) => {
  const filter = req.query.type ? { type: req.query.type } : {};
  res.json(await Department.find(filter).sort({ name: 1 }).populate('head', 'name email'));
});

router.use(protect, authorize('admin'));

const rules = (partial = false) => [
  (partial ? body('name').optional() : body('name')).trim().notEmpty().withMessage('Name is required'),
  body('type').optional().isIn(['service', 'academic']).withMessage('Invalid type'),
  body('head').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid head'),
  body('categories').optional().isArray(),
  body('categories.*').optional().isIn(CATEGORIES).withMessage('Invalid category'),
];

/** A category may route to only one department. */
async function assertCategoriesFree(categories = [], exceptId) {
  if (!categories.length) return;
  const taken = await Department.findOne({ categories: { $in: categories }, ...(exceptId ? { _id: { $ne: exceptId } } : {}) });
  if (taken) throw new HttpError(409, `A category you chose is already routed to ${taken.name}`);
}

router.post('/', rules(), validate, async (req, res) => {
  await assertCategoriesFree(req.body.categories);
  const dep = await Department.create({ ...req.body, head: req.body.head || undefined });
  res.status(201).json(await dep.populate('head', 'name email'));
});

router.patch('/:id', rules(true), validate, async (req, res) => {
  await assertCategoriesFree(req.body.categories, req.params.id);
  const update = { ...req.body };
  if (update.head === '') update.head = null;
  const dep = await Department.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true }).populate('head', 'name email');
  if (!dep) throw new HttpError(404, 'Department not found');
  res.json(dep);
});

router.delete('/:id', async (req, res) => {
  if (await User.exists({ department: req.params.id })) {
    throw new HttpError(400, 'Move or remove the users in this department first');
  }
  const dep = await Department.findByIdAndDelete(req.params.id);
  if (!dep) throw new HttpError(404, 'Department not found');
  res.json({ msg: 'Department deleted' });
});

module.exports = router;
