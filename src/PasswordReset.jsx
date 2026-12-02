import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout.jsx';
import { request } from './api.js';

export default function PasswordReset() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (email && (!values.newPassword.trim() || values.newPassword !== values.confirmation)) {
      setError('Enter a new password and make sure both passwords match.');
      return;
    }
    setPending(true);
    setError('');
    try {
      if (email) {
        await request('/users/password-reset/confirm', {
          method: 'POST', data: { email, otp: values.otp, newPassword: values.newPassword },
        });
        navigate('/login', { replace: true, state: { message: 'Password reset. Sign in with your new password.' } });
      } else {
        const address = values.email.trim();
        await request('/users/password-reset/request', { method: 'POST', data: { email: address } });
        setEmail(address);
      }
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthLayout title={email ? 'Enter your reset code' : 'Reset your password'}
      description={email ? `A code was requested for ${email}. Enter your code and choose a new password.` : 'Enter the email address for your account.'}
      error={error} footer={<Link to="/login">Back to sign in</Link>}>
      <form key={email} className="form-stack" onSubmit={submit}>
        {email ? <>
          <label>Reset code<input name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
          <label>New password<input name="newPassword" type="password" autoComplete="new-password" required /></label>
          <label>Confirm new password<input name="confirmation" type="password" autoComplete="new-password" required /></label>
        </> : <label>Email<input name="email" type="email" autoComplete="email" required /></label>}
        <button className="primary" disabled={pending}>
          {pending ? 'Please wait…' : email ? 'Reset password' : 'Request code'}
        </button>
        {email && <button type="button" disabled={pending} onClick={() => { setEmail(''); setError(''); }}>Use a different email</button>}
      </form>
    </AuthLayout>
  );
}
