// Reusable centered pop-up with a dimmed backdrop.
// Used for notices now and for the vote result + stats in step 6.
// `tone` sets the accent color: 'red' | 'blue'.
export default function Popup({ title, tone = 'red', onClose, children }) {
  return (
    <div className="popup-backdrop" onClick={onClose}>
      <div
        className={`popup popup-${tone}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        {title && <h2 className="popup-title">{title}</h2>}
        {children}
      </div>
    </div>
  );
}
