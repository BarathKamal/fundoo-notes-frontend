import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout.jsx';
import { request } from './api.js';

export default function Register({ footer }) {
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const { firstName, email, password, confirmation } = Object.fromEntries(
      new FormData(event.currentTarget),
    );
    if (!firstName.trim() || !password.trim()) {
      setError('Enter a first name and password.');
      return;
    }
    if (password !== confirmation) {
      setError('Passwords must match.');
      return;
    }
    setPending(true);
    setError('');
    try {
      await request('/users/register', {
        method: 'POST', data: { firstName: firstName.trim(), email: email.trim(), password },
      });
      navigate('/login', { replace: true, state: { message: 'Account created. You can now sign in.' } });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout title="Create an account" error={error} footer={footer}>
      <form onSubmit={submit} className="form-stack">
        <label>First name<input name="firstName" autoComplete="given-name" required /></label>
        <label>Email<input type="email" name="email" autoComplete="email" required /></label>
        <label>Password<input type="password" name="password" autoComplete="new-password" required /></label>
        <label>Confirm password<input type="password" name="confirmation" autoComplete="new-password" required /></label>
        <button className="primary" disabled={pending}>{pending ? 'Creating account…' : 'Create account'}</button>
      </form>
    </AuthLayout>
  );
}
