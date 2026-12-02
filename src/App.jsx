import { useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import Login from './Login.jsx';
import PasswordReset from './PasswordReset.jsx';
import Register from './Register.jsx';
import Workspace from './Workspace.jsx';
import { request } from './api.js';

const sessionKey = 'fundoo.session';

function Protected({ token, children }) {
  const { pathname, search } = useLocation();
  return token ? children : <Navigate to="/login" replace state={{ returnTo: pathname + search }} />;
}

export default function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem(sessionKey) || '');
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();

  function startSession(value) {
    sessionStorage.setItem(sessionKey, value);
    setToken(value);
  }

  function endSession(message) {
    sessionStorage.removeItem(sessionKey);
    setToken('');
    navigate('/login', { replace: true, state: { message } });
  }

  async function signOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await request('/users/logout', { method: 'POST', token, signal: AbortSignal.timeout(8000) });
      endSession('Signed out.');
    } catch (failure) {
      endSession(failure.status === 401 ? 'Signed out.' : 'Signed out on this device. The server could not confirm sign-out.');
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to="/notes" replace /> : <Login onLogin={startSession} recoveryLink={<Link to="/password-reset">Forgot password?</Link>} />} />
      <Route path="/password-reset" element={token ? <Navigate to="/notes" replace /> : <PasswordReset />} />
      <Route path="/register" element={token ? <Navigate to="/notes" replace /> : <Register footer={<Link to="/login">Back to sign in</Link>} />} />
      <Route path="/notes/*" element={
        <Protected token={token}>
          <Workspace token={token} onExpired={() => endSession('Your session expired. Please sign in again.')}
            onSignOut={signOut} signingOut={signingOut} />
        </Protected>
      } />
      <Route path="*" element={<Navigate to={token ? '/notes' : '/login'} replace />} />
    </Routes>
  );
}
