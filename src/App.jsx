import { Route, Routes } from 'react-router-dom';

export default function App() {
  return <Routes><Route path="*" element={<h1>Fundoo Notes</h1>} /></Routes>;
}
