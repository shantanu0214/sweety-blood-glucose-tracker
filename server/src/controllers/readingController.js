const Reading = require('../models/readingModel');
const AppError = require('../utils/errors');

// Same 404 for "missing" and "belongs to someone else"
const notFound = () => new AppError(404, 'NOT_FOUND', 'Reading not found');

exports.list = async (req, res) => {
  res.json({ readings: await Reading.list(req.userId, req.valid.query) });
};

exports.getOne = async (req, res) => {
  const reading = await Reading.findById(req.userId, req.valid.params.id);
  if (!reading) throw notFound();
  res.json({ reading });
};

exports.create = async (req, res) => {
  res.status(201).json({ reading: await Reading.create(req.userId, req.valid.body) });
};

exports.update = async (req, res) => {
  const reading = await Reading.update(req.userId, req.valid.params.id, req.valid.body);
  if (!reading) throw notFound();
  res.json({ reading });
};

exports.remove = async (req, res) => {
  if (!(await Reading.remove(req.userId, req.valid.params.id))) throw notFound();
  res.status(204).end();
};
