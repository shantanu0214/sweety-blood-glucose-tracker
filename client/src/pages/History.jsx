import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import useFetch from '../hooks/useFetch';
import ReadingTable from '../components/ReadingTable';
import { Loading, Empty, ErrorState } from '../components/State';
import { today } from '../utils';

export default function History() {
  const [date, setDate] = useState('');
  const invalid = date && (date > today() || date < '1900-01-01');
  const list = useFetch(() => api.readings(date && !invalid ? { from: date, to: date } : {}), date);

  return (
    <>
      <header>
        <h1>History</h1>
        <div className="filter">
          <input type="date" aria-label="Filter by date" max={today()} value={date} onChange={(e) => setDate(e.target.value)} />
          {date && <button className="secondary" onClick={() => setDate('')}>Show all</button>}
        </div>
      </header>
      {invalid && <p className="error" role="alert">Choose a date from 1900 up to today.</p>}
      {invalid ? null : list.loading ? <Loading /> : list.error ? <ErrorState message={list.error} onRetry={list.reload} />
        : list.data.readings.length ? <ReadingTable readings={list.data.readings} onChange={list.reload} />
        : <Empty>No readings {date ? 'on this date' : 'yet'}.<Link to="/add">Add a reading</Link></Empty>}
    </>
  );
}
