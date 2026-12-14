import './StatusBanner.css'

/**
 * Reusable feedback banner for Error, Empty, Success, and Info states.
 */
const StatusBanner = ({
  variant = 'info',
  icon,
  title,
  message,
  actionLabel,
  onAction,
}) => {
  const defaultIcons = {
    error: '⚠️',
    empty: '🔍',
    success: '✅',
    info: 'ℹ️',
  }

  const isAlert = variant === 'error'

  return (
    <div
      className={`status-banner status-banner-${variant}`}
      role={isAlert ? 'alert' : 'status'}
      aria-live={isAlert ? 'assertive' : 'polite'}
    >
      <span className="status-banner-icon" aria-hidden="true">
        {icon || defaultIcons[variant]}
      </span>
      <div className="status-banner-body">
        {title && <h3>{title}</h3>}
        {message && <p>{message}</p>}
      </div>
      {actionLabel && onAction && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export default StatusBanner
