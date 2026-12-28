import { useState } from 'react';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import { SLOTS, today, dateError, valueError } from '../utils';

// Adds a reading, or edits `reading` when it has an id
export default function ReadingForm({ reading = {}, onSaved, onCancel }) {
  const notify = useToast();
  const [form, setForm] = useState({
    date: reading.date || today(),
    slot: Object.hasOwn(SLOTS, reading.slot ?? '') ? reading.slot : 'MORNING_FASTING',
    value: String(reading.value ?? ''),
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const found = { date: dateError(form.date), value: valueError(form.value) };
    setErrors(found);
    if (found.date || found.value) return;
    setSaving(true);
    try {
      const body = { ...form, value: Number(form.value) };
      await (reading.id ? api.updateReading(reading.id, body) : api.addReading(body));
      notify(reading.id ? 'Changes saved' : 'Reading added');
      setForm({ ...form, value: '' });
      onSaved?.();
    } catch (err) {
      setErrors(err.fields);
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <label>Date
        <input type="date" name="date" min="1900-01-01" max={today()} value={form.date} onChange={set} />
        {errors.date && <em>{errors.date}</em>}
      </label>
      <label>Time slot
        <select name="slot" value={form.slot} onChange={set}>
          {Object.entries(SLOTS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </label>
      <label>Glucose (mg/dl)
        <input name="value" autoFocus={!!reading.id} inputMode="numeric" placeholder="40 to 600" value={form.value} onChange={set} />
        {errors.value && <em>{errors.value}</em>}
      </label>
      <div className="actions">
        <button disabled={saving}>{saving ? 'Saving…' : reading.id ? 'Save changes' : 'Add reading'}</button>
        {onCancel && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
