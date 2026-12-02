import { Link, Route, Routes, useLocation } from 'react-router-dom';
import Register from './Register.jsx';

function Home() {
  const { state } = useLocation();
  return <main><h1>Fundoo Notes</h1>{state?.message && <p role="status">{state.message}</p>}<Link to="/register">Create an account</Link></main>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<Home />} />
    </Routes>
  );
}
