import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import useFetch from '../hooks/useFetch';
import Stats from '../components/Stats';
import { Loading, ErrorState } from '../components/State';
import { SLOTS, today, formatDate } from '../utils';

export default function Dashboard() {
  const [date, setDate] = useState(today);
  const day = useFetch(() => api.daily(date), date);
  const month = useFetch(api.monthToDate);

  return (
    <>
      <header>
        <h1>Dashboard</h1>
        <input type="date" aria-label="Date" min="1900-01-01" max={today()} value={date}
          onChange={(e) => e.target.value && setDate(e.target.value)} />
      </header>
      <section>
        <h2>{formatDate(date)}</h2>
        {day.loading ? <Loading /> : day.error ? <ErrorState message={day.error} onRetry={day.reload} /> : (
          <>
            <ol className="day">
              {Object.entries(SLOTS).map(([key, label]) => {
                const r = day.data.readings.find((x) => x.slot === key);
                return (
                  <li key={key} className={r ? 'filled' : ''}>
                    <span>{label}</span>
                    {r ? <strong>{r.value} <small>mg/dl</small></strong>
                      : <Link to={`/add?date=${date}&slot=${key}`}>Add reading</Link>}
                  </li>
                );
              })}
            </ol>
            <Stats summary={day.data.summary} />
          </>
        )}
      </section>
      <section>
        <h2>This month so far</h2>
        {month.loading ? <Loading /> : month.error ? <ErrorState message={month.error} onRetry={month.reload} />
          : <Stats summary={month.data.summary} />}
      </section>
    </>
  );
}
