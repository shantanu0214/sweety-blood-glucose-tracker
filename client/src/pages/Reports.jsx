import { useState } from 'react';
import { api } from '../api';
import useFetch from '../hooks/useFetch';
import Stats from '../components/Stats';
import ReadingTable from '../components/ReadingTable';
import { Loading, Empty, ErrorState } from '../components/State';
import { today, formatDate } from '../utils';

const TABS = { daily: 'Daily', month: 'Month to date', previous: 'Previous month' };

export default function Reports() {
  const [tab, setTab] = useState('daily');
  const [date, setDate] = useState(today);
  const key = `${tab}:${date}`;
  const report = useFetch(async () => {
    const data = await (tab === 'daily' ? api.daily(date)
      : tab === 'month' ? api.monthToDate() : api.previousMonth());
    return { ...data, key };
  }, key);
  // Never draw one tab with another tab's data
  const data = report.data?.key === key ? report.data : null;

  return (
    <>
      <header><h1>Reports</h1></header>
      <div className="tabs">
        {Object.entries(TABS).map(([id, label]) => (
          <button key={id} className={tab === id ? '' : 'secondary'} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>
      {tab === 'daily' && (
        <label className="pick">Report date
          <input type="date" min="1900-01-01" max={today()} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
        </label>
      )}
      {report.error ? <ErrorState message={report.error} onRetry={report.reload} /> : !data ? <Loading /> : (
        <>
          <h2>{formatDate(data.from)}{data.from !== data.to && ` to ${formatDate(data.to)}`}</h2>
          {data.summary.count === 0 ? <Empty>No readings in this period.</Empty> : <Stats summary={data.summary} />}
          {data.readings?.length > 0 && <ReadingTable readings={data.readings} onChange={report.reload} />}
        </>
      )}
    </>
  );
}
