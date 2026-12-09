import Icon from "./Icon";

function Toast({ toast, onClose }) {
  return (
    <div className="toast-region" aria-live="polite" aria-atomic="true">
      {toast && (
        <div className={`toast${toast.error ? " is-error" : ""}`} role={toast.error ? "alert" : "status"}>
          <Icon name={toast.error ? "alert" : "check"} size={16} />
          <span>{toast.text}</span>
          {toast.action && (
            <button type="button" className="btn-link" onClick={toast.action.run}>{toast.action.label}</button>
          )}
          <button type="button" className="icon-btn" aria-label="Dismiss" onClick={onClose}>
            <Icon name="x" size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

export default Toast;
