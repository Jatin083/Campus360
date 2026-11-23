const router = require('express').Router();
const { body } = require('express-validator');
const LostFound = require('../models/LostFound');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { protect } = require('../middleware/auth');
const HttpError = require('../utils/httpError');
const { saveImage } = require('../services/storage');
const { notify } = require('../services/notify');

const ITEM_TYPES = LostFound.schema.path('itemType').enumValues;
const POPULATE = [
  { path: 'postedBy', select: 'name email role' },
  { path: 'claims.by', select: 'name email role' },
];

router.use(protect);

// GET /api/lostfound?kind=&itemType=&status=&q=&location=
router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.kind) filter.kind = req.query.kind;
  if (req.query.itemType) filter.itemType = req.query.itemType;
  filter.status = req.query.status || { $in: ['open', 'claimed'] };
  if (req.query.status === 'all') delete filter.status;
  if (req.query.mine === 'true') filter.postedBy = req.user._id;
  const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (req.query.q) filter.$or = [{ title: { $regex: esc(req.query.q), $options: 'i' } }, { description: { $regex: esc(req.query.q), $options: 'i' } }];
  if (req.query.location) filter.location = { $regex: esc(req.query.location), $options: 'i' };

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = 12;
  const [items, total] = await Promise.all([
    LostFound.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate(POPULATE),
    LostFound.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

// POST /api/lostfound - everyone can post
router.post(
  '/',
  upload.single('image'),
  [
    body('kind').isIn(['lost', 'found']).withMessage('Choose lost or found'),
    body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 120 }),
    body('description').optional().trim().isLength({ max: 1000 }),
    body('itemType').optional().isIn(ITEM_TYPES).withMessage('Invalid item type'),
    body('location').trim().notEmpty().withMessage('Location is required'),
    body('date').optional({ values: 'falsy' }).isISO8601().withMessage('Invalid date'),
  ],
  validate,
  async (req, res) => {
    const { kind, title, description, itemType, location, date } = req.body;
    const image = req.file ? await saveImage(req.file, 'campus360/lostfound') : undefined;
    const item = await LostFound.create({
      kind,
      title,
      description,
      itemType,
      location,
      date: date || undefined,
      image,
      postedBy: req.user._id,
    });
    res.status(201).json(await item.populate(POPULATE));
  }
);

router.get('/:id', async (req, res) => {
  const item = await LostFound.findById(req.params.id).populate(POPULATE);
  if (!item) throw new HttpError(404, 'Item not found');
  res.json(item);
});

// POST /api/lostfound/:id/claim - "this is mine" (for found items) or "I found it" (for lost items)
router.post('/:id/claim', [body('message').trim().notEmpty().withMessage('Add a short message').isLength({ max: 500 })], validate, async (req, res) => {
  const item = await LostFound.findById(req.params.id);
  if (!item) throw new HttpError(404, 'Item not found');
  if (String(item.postedBy) === String(req.user._id)) throw new HttpError(400, 'You cannot claim your own post');
  if (item.status === 'returned') throw new HttpError(400, 'This item has already been returned');
  if (item.claims.some((c) => String(c.by) === String(req.user._id))) throw new HttpError(409, 'You have already responded to this post');

  item.claims.push({ by: req.user._id, message: req.body.message });
  item.status = 'claimed';
  await item.save();

  await notify([item.postedBy], {
    title: item.kind === 'found' ? 'Someone claimed an item you found' : 'Someone may have found your item',
    message: `${req.user.name} on "${item.title}": ${req.body.message}`,
    link: `/lost-found/${item._id}`,
    email: true,
  });
  res.json(await item.populate(POPULATE));
});

// PATCH /api/lostfound/:id/returned - poster marks it returned
router.patch('/:id/returned', async (req, res) => {
  const item = await LostFound.findById(req.params.id);
  if (!item) throw new HttpError(404, 'Item not found');
  if (String(item.postedBy) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new HttpError(403, 'Only the person who posted this can mark it returned');
  }
  item.status = 'returned';
  await item.save();
  res.json(await item.populate(POPULATE));
});

router.delete('/:id', async (req, res) => {
  const item = await LostFound.findById(req.params.id);
  if (!item) throw new HttpError(404, 'Item not found');
  if (String(item.postedBy) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new HttpError(403, 'You can only delete your own posts');
  }
  await item.deleteOne();
  res.json({ msg: 'Post deleted' });
});

module.exports = router;
