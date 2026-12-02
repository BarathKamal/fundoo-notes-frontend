import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import NoteEditor from './NoteEditor.jsx';
import { request } from './api.js';

const navigation = [{ path: '/notes', label: 'Notes', icon: '▤' }];

export default function Workspace({ token, onExpired, onSignOut, signingOut }) {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState(null);
  const [revision, setRevision] = useState(0);
  const expired = useRef(onExpired);
  useEffect(() => { expired.current = onExpired; }, [onExpired]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    request('/notes', { token, signal: controller.signal })
      .then(result => {
        if (!Array.isArray(result)) throw new Error('The server returned an invalid notes list.');
        if (!controller.signal.aborted) setNotes(result);
      })
      .catch(failure => {
        if (controller.signal.aborted) return;
        if (failure.status === 401) expired.current();
        else setError(failure.message);
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, revision]);

  function storeNote(updated) {
    setNotes(current => current.some(note => note.id === updated.id)
      ? current.map(note => note.id === updated.id ? updated : note)
      : [updated, ...current]);
  }

  async function saveNote(data) {
    const id = editor.note?.id;
    try {
      const updated = await request(id == null ? '/notes' : `/notes/${id}`, {
        method: id == null ? 'POST' : 'PUT', token, data,
      });
      storeNote(updated);
    } catch (failure) {
      if (failure.status === 401) expired.current();
      throw failure;
    }
  }

  const visible = notes.filter(note => !note.archived && !note.trashed);

  return (
    <div className="workspace">
      <header className="topbar">
        <NavLink className="wordmark" to="/notes"><span className="brand-mark" aria-hidden="true">F</span>Fundoo Notes</NavLink>
        <button className="signout" onClick={onSignOut} disabled={signingOut}>{signingOut ? 'Signing out…' : 'Sign out'}</button>
      </header>
      <aside className="sidebar">
        <nav aria-label="Notebook">
          {navigation.map(({ path, label, icon }) => (
            <NavLink to={path} end key={path}><span aria-hidden="true">{icon}</span>{label}</NavLink>
          ))}
        </nav>
      </aside>
      <main className="content">
        <div className="content-heading">
          <h1>Notes</h1>
          <button className="primary" disabled={loading || Boolean(error)} onClick={() => setEditor({})}>+ New note</button>
        </div>
        {loading && <p role="status" className="muted">Loading notes…</p>}
        {!loading && error && <div className="error" role="alert">{error} <button onClick={() => setRevision(value => value + 1)}>Retry</button></div>}
        {!loading && !error && (visible.length ? (
          <ul className="note-grid">
            {visible.map(note => <li key={note.id} className="note-card">
              <h2><button className="note-title" onClick={() => setEditor({ note })}>{note.title}</button></h2>{note.description && <p className="note-description">{note.description}</p>}
            </li>)}
          </ul>
        ) : <p className="empty">No notes yet.</p>)}
        {editor && <NoteEditor note={editor.note} onSave={saveNote} onClose={() => setEditor(null)} />}
      </main>
    </div>
  );
}
