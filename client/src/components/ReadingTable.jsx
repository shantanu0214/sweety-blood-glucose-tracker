import { useState } from 'react';
import { api } from '../api';
import { useToast } from '../context/ToastContext';
import { SLOTS, formatDate } from '../utils';
import ReadingForm from './ReadingForm';

export default function ReadingTable({ readings, onChange }) {
  const notify = useToast();
  const [editing, setEditing] = useState(null);

  const remove = async (r) => {
    if (!window.confirm(`Delete the ${SLOTS[r.slot]} reading for ${formatDate(r.date)}?`)) return;
    try {
      await api.deleteReading(r.id);
      notify('Reading deleted');
      onChange();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <>
      {editing && (
        <section className="card">
          <h2>Edit reading</h2>
          <ReadingForm key={editing.id} reading={editing} onCancel={() => setEditing(null)}
            onSaved={() => { setEditing(null); onChange(); }} />
        </section>
      )}
      <ul className="readings">
        {readings.map((r) => (
          <li key={r.id}>
            <div><b>{SLOTS[r.slot]}</b><span>{formatDate(r.date)}</span></div>
            <strong>{r.value} <small>mg/dl</small></strong>
            <div>
              <button className="link" onClick={() => setEditing(r)}>Edit</button>
              <button className="link danger" onClick={() => remove(r)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
