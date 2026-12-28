const env = require('../config/env');
const Reading = require('../models/readingModel');
const dates = require('../utils/dates');

const build = async (userId, range) => ({
  ...range,
  summary: await Reading.summary(userId, range),
});

exports.daily = async (userId, date = dates.today(env.timezone)) => {
  const range = { from: date, to: date };
  const [report, readings] = await Promise.all([build(userId, range), Reading.list(userId, range)]);
  return { ...report, readings };
};

exports.monthToDate = (userId) => build(userId, dates.monthToDate(dates.today(env.timezone)));
exports.previousMonth = (userId) => build(userId, dates.previousMonth(dates.today(env.timezone)));
