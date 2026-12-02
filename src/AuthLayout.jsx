export default function AuthLayout({ title, description, error, children, footer }) {
  return (
    <main className="auth-page">
      <div className="auth-panel">
        <div className="wordmark"><span className="brand-mark" aria-hidden="true">F</span>Fundoo Notes</div>
        <h1>{title}</h1>
        {description && <p className="muted">{description}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        {children}
        {footer && <div className="auth-footer">{footer}</div>}
      </div>
    </main>
  );
}
