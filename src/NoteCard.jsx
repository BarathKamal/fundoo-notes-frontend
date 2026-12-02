export default function NoteCard({ note, disabled, onEdit, onPin, children }) {
  return (
    <li className="note-card">
      <div className="note-card-heading">
        <h3>{onEdit
          ? <button className="note-title" onClick={onEdit} disabled={disabled}>{note.title}</button>
          : note.title}</h3>
        {onPin && <button className="pin-button" aria-pressed={note.pinned} disabled={disabled} onClick={onPin}>Pin</button>}
      </div>
      {note.description && <p className="note-description">{note.description}</p>}
      {children && <div className="note-actions">{children}</div>}
    </li>
  );
}
