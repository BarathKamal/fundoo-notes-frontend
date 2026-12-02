import { useEffect, useRef, useState } from 'react';

export default function NoteEditor({ note, onSave, onClose }) {
  const dialog = useRef(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    const { title, description } = Object.fromEntries(new FormData(event.currentTarget));
    if (!title.trim()) {
      setError('Enter a title for this note.');
      return;
    }
    setPending(true);
    setError('');
    try {
      await onSave({ title: title.trim(), description });
      onClose();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="editor-title" onCancel={event => {
      event.preventDefault();
      if (!pending) onClose();
    }}>
      <form className="form-stack" onSubmit={submit}>
        <h2 id="editor-title">{note ? 'Edit note' : 'New note'}</h2>
        <label>Title<input name="title" defaultValue={note?.title} required autoFocus /></label>
        <label>Note<textarea name="description" rows={6} defaultValue={note?.description ?? ''} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" onClick={onClose} disabled={pending}>Cancel</button>
          <button className="primary" disabled={pending}>{pending ? 'Saving…' : 'Save note'}</button>
        </div>
      </form>
    </dialog>
  );
}
