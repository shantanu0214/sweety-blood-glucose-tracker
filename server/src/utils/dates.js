const toIso = (date) => date.toISOString().slice(0, 10);

// Today's calendar date in the given timezone, as YYYY-MM-DD
const today = (timeZone, now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now);

const isRealDate = (text) => {
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && toIso(date) === text;
};

const monthToDate = (todayIso) => ({ from: `${todayIso.slice(0, 7)}-01`, to: todayIso });

const previousMonth = (todayIso) => {
  const [year, month] = todayIso.split('-').map(Number);
  return {
    from: toIso(new Date(Date.UTC(year, month - 2, 1))),
    to: toIso(new Date(Date.UTC(year, month - 1, 0))), // day 0 = last day of prior month
  };
};

module.exports = { today, isRealDate, monthToDate, previousMonth };
