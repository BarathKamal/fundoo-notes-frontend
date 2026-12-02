import { useEffect, useRef, useState } from 'react';
import { NavLink, useMatch } from 'react-router-dom';
import ExcelImport from './ExcelImport.jsx';
import NoteCard from './NoteCard.jsx';
import NoteEditor from './NoteEditor.jsx';
import { request } from './api.js';

const navigation = [
  { path: '/notes', label: 'Notes', icon: '▤' },
  { path: '/notes/archive', label: 'Archive', icon: '□' },
  { path: '/notes/trash', label: 'Trash', icon: '⌫' },
];

export default function Workspace({ token, onExpired, onSignOut, signingOut }) {
  const trash = Boolean(useMatch('/notes/trash'));
  const archive = Boolean(useMatch('/notes/archive'));
  const active = !archive && !trash;
  const [query, setQuery] = useState('');
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [pending, setPending] = useState(new Set());
  const mutations = useRef(new Set());
  const [importOpen, setImportOpen] = useState(false);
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

  async function saveNote(data, id) {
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

  async function changeNote(id, action) {
    if (mutations.current.has(id)) return;
    mutations.current.add(id);
    setPending(new Set(mutations.current));
    setActionError('');
    try {
      if (action === 'delete') {
        await request(`/notes/${id}`, { method: 'DELETE', token });
        setNotes(current => current.filter(note => note.id !== id));
      } else {
        const updated = await request(`/notes/${id}/${action}`, { method: 'PATCH', token });
        storeNote(updated);
      }
    } catch (failure) {
      if (failure.status === 401) expired.current();
      else setActionError(failure.message);
    } finally {
      mutations.current.delete(id);
      setPending(new Set(mutations.current));
    }
  }

  function deleteForever(note) {
    if (window.confirm(`Permanently delete “${note.title}”? This action cannot be undone.`)) {
      void changeNote(note.id, 'delete');
    }
  }

  const term = query.trim().toLowerCase();
  const viewNotes = notes.filter(note => trash
    ? note.trashed
    : !note.trashed && Boolean(note.archived) === archive);
  const visible = viewNotes.filter(note => [note.title, note.description].some(
    value => value?.toLowerCase().includes(term),
  ));
  const groups = active ? [
    { label: 'Pinned', notes: visible.filter(note => note.pinned) },
    { label: 'All other notes', notes: visible.filter(note => !note.pinned) },
  ] : [{ label: trash ? 'Trashed notes' : 'Archived notes', notes: visible }];
  const heading = trash ? 'Trash' : archive ? 'Archive' : 'Notes';
  const emptyMessage = trash ? 'No notes in Trash.' : archive ? 'No archived notes.' : 'No notes yet.';
  return (
    <div className="workspace">
      <header className="topbar">
        <NavLink className="wordmark" to="/notes"><span className="brand-mark" aria-hidden="true">F</span>Fundoo Notes</NavLink>
        <label className="search-box">
          <span className="sr-only">Search current view</span>
          <span aria-hidden="true">⌕</span>
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search notes" />
        </label>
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
          <h1>{heading}</h1>
          {active && <div className="content-actions">
            <button disabled={loading || Boolean(error)} onClick={() => setImportOpen(true)}>Import Excel</button>
            <button className="primary" disabled={loading || Boolean(error)} onClick={() => setEditor({})}>+ New note</button>
          </div>}
        </div>
        {loading && <p role="status" className="muted">Loading notes…</p>}
        {!loading && error && <div className="error" role="alert">{error} <button onClick={() => setRevision(value => value + 1)}>Retry</button></div>}
        {actionError && <p className="error" role="alert">{actionError}</p>}
        {!loading && !error && (visible.length ? groups.map(group => group.notes.length > 0 && (
          <section key={group.label} className="note-section" aria-label={group.label}>
            <h2>{group.label}</h2>
            <ul className="note-grid">
              {group.notes.map(note => (
                <NoteCard key={note.id} note={note} disabled={pending.has(note.id)}
                  onEdit={!trash ? () => setEditor({ note }) : undefined}
                  onPin={active ? () => changeNote(note.id, 'pin') : undefined}>
                  {!trash && <button disabled={pending.has(note.id)} onClick={() => changeNote(note.id, 'archive')}>
                    {archive ? 'Unarchive' : 'Archive'}
                  </button>}
                  <button disabled={pending.has(note.id)} onClick={() => changeNote(note.id, 'trash')}>
                    {trash ? 'Restore' : 'Move to Trash'}
                  </button>
                  {trash && <button className="danger" disabled={pending.has(note.id)} onClick={() => deleteForever(note)}>
                    Delete forever
                  </button>}
                </NoteCard>
              ))}
            </ul>
          </section>
        )) : <p className="empty">{term && viewNotes.length ? 'No notes match your search.' : emptyMessage}
          {term && <button onClick={() => setQuery('')}>Clear search</button>}
        </p>)}
        {editor && <NoteEditor note={editor.note} onSave={data => saveNote(data, editor.note?.id)}
          onClose={() => setEditor(null)} />}
        {importOpen && <ExcelImport onCreate={saveNote} onClose={() => setImportOpen(false)} />}
      </main>
    </div>
  );
}
