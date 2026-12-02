import { useEffect, useRef, useState } from 'react';

async function readNotes(file) {
  const { readSheet } = await import('read-excel-file/browser');
  let rows;
  try {
    rows = await readSheet(file);
  } catch {
    throw new Error('Could not read this Excel workbook. Choose a valid .xlsx file.');
  }

  const [header = [], ...body] = rows;
  const columns = header.slice(0, 2).map(value => String(value ?? '').trim().toLowerCase());
  if (columns[0] !== 'title' || columns[1] !== 'description') {
    throw new Error('Use Title and Description as the first two headers on the first sheet.');
  }

  const notes = body.flatMap(([titleCell, descriptionCell], index) => {
    const title = String(titleCell ?? '').trim();
    const description = String(descriptionCell ?? '');
    if (!title && !description.trim()) return [];
    const row = index + 2;
    if (!title) throw new Error(`Row ${row} needs a title. No rows were imported.`);
    return [{ row, title, description }];
  });
  if (!notes.length) throw new Error('Add at least one note below the headers.');
  return notes;
}

export default function ExcelImport({ onCreate, onClose }) {
  const dialog = useRef(null);
  const [pending, setPending] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (pending || finished) return;
    const file = new FormData(event.currentTarget).get('workbook');
    if (!file?.size || !file.name.toLowerCase().endsWith('.xlsx')) {
      setError('Choose a nonempty .xlsx workbook.');
      return;
    }

    setPending(true);
    setError('');
    setProgress('Reading workbook…');
    try {
      const notes = await readNotes(file);
      let saved = 0;
      for (const { row, title, description } of notes) {
        setProgress(`Imported ${saved} of ${notes.length}. Saving row ${row}…`);
        try {
          await onCreate({ title, description });
          saved += 1;
        } catch (failure) {
          setFinished(true);
          setProgress(`Confirmed ${saved} of ${notes.length} notes.`);
          setError(`Import stopped at row ${row}: ${failure.message} Check your notes before importing the remaining rows.`);
          return;
        }
      }
      setProgress(`Imported ${saved} ${saved === 1 ? 'note' : 'notes'}.`);
      setFinished(true);
    } catch (failure) {
      setProgress('');
      setError(failure.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="import-title" onCancel={event => {
      event.preventDefault();
      if (!pending) onClose();
    }}>
      <form className="form-stack" onSubmit={submit}>
        <h2 id="import-title">Import notes from Excel</h2>
        <p className="muted">On the first sheet, use Title and Description as the first two column headers. Notes are added to your account.</p>
        {!finished && <label>Excel workbook<input name="workbook" type="file" accept=".xlsx" required disabled={pending} /></label>}
        {progress && <p className="notice" role="status">{progress}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" onClick={onClose} disabled={pending}>{finished ? 'Done' : 'Cancel'}</button>
          {!finished && <button className="primary" disabled={pending}>{pending ? 'Importing…' : 'Import notes'}</button>}
        </div>
      </form>
    </dialog>
  );
}
