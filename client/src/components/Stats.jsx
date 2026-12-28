export default function Stats({ summary }) {
  const items = [
    ['Highest', summary.highest],
    ['Lowest', summary.lowest],
    ['Average', summary.average?.toFixed(1)],
    ['Readings', summary.count],
  ];
  return (
    <dl className="stats">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value ?? '–'}{label !== 'Readings' && value != null && <small> mg/dl</small>}</dd>
        </div>
      ))}
    </dl>
  );
}
