const reports = require('../services/reportService');

exports.daily = async (req, res) => {
  res.json(await reports.daily(req.userId, req.valid.query.date));
};
exports.monthToDate = async (req, res) => {
  res.json(await reports.monthToDate(req.userId));
};
exports.previousMonth = async (req, res) => {
  res.json(await reports.previousMonth(req.userId));
};
