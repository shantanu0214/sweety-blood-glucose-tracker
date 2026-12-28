export const SLOTS = {
  MORNING_FASTING: 'Morning (fasting)',
  AFTER_BREAKFAST: 'After breakfast',
  AFTER_LUNCH: 'After lunch',
  AFTER_DINNER: 'After dinner',
};

export const today = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: import.meta.env.VITE_APP_TIMEZONE || 'Asia/Kolkata',
  year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date());

export const formatDate = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

export const dateError = (date) => {
  if (!date) return 'Choose a date';
  if (date > today()) return 'Future dates are not allowed';
  if (date < '1900-01-01') return 'Invalid date';
  return '';
};

export const valueError = (text) =>
  /^\d+$/.test(text) && +text >= 40 && +text <= 600 ? '' : 'Enter a whole number from 40 to 600';
