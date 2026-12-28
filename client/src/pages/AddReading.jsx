import { useNavigate, useSearchParams } from 'react-router-dom';
import ReadingForm from '../components/ReadingForm';

export default function AddReading() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const initial = { date: params.get('date'), slot: params.get('slot') };
  return (
    <>
      <header><h1>Add reading</h1></header>
      <section className="card">
        <ReadingForm reading={initial} onSaved={() => navigate('/history')} />
      </section>
    </>
  );
}
