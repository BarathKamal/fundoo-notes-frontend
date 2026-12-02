import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout.jsx';
import { request } from './api.js';

export default function Login({ onLogin, recoveryLink }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError('');
    try {
      const result = await request('/users/login', {
        method: 'POST', data: { email: email.trim(), password },
      });
      if (typeof result?.token !== 'string' || !result.token) throw new Error('The server did not return a session token.');
      onLogin(result.token);
      navigate(state?.returnTo || '/notes', { replace: true });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout title="Sign in" error={error} footer={<Link to="/register">Create an account</Link>}>
      {state?.message && <p className="notice" role="status">{state.message}</p>}
      <form className="form-stack" onSubmit={submit}>
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
        {recoveryLink}
        <button className="primary" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </AuthLayout>
  );
}
