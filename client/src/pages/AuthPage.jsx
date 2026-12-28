import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const { user, login } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const validate = () => {
    const found = {};
    const bytes = new TextEncoder().encode(form.password).length;
    if (isRegister && !form.name.trim()) found.name = 'Enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = 'Enter a valid email';
    if (!form.password) found.password = 'Enter your password';
    else if (isRegister && (bytes < 8 || bytes > 72)) found.password = 'Use 8 to 72 characters';
    return found;
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      if (isRegister) {
        await api.register(form);
        notify('Account created. Log in to continue.');
        navigate('/login');
      } else {
        await login({ email: form.email, password: form.password });
      }
    } catch (err) {
      setErrors(err.fields);
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const field = (name, label, type) => (
    <label>{label}
      <input type={type} value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
      {errors[name] && <em>{errors[name]}</em>}
    </label>
  );

  return (
    <div className="auth">
      <section className="card">
        <strong className="brand">Sweety</strong>
        <h1>{isRegister ? 'Create your account' : 'Log in'}</h1>
        <form onSubmit={submit} noValidate>
          {isRegister && field('name', 'Name', 'text')}
          {field('email', 'Email', 'email')}
          {field('password', 'Password', 'password')}
          <button disabled={busy}>{busy ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}</button>
        </form>
        <p>{isRegister ? <Link to="/login">I already have an account</Link> : <Link to="/register">Create an account</Link>}</p>
      </section>
    </div>
  );
}
