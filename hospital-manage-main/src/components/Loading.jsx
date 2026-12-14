import './Loading.css'

const Loading = ({ message = 'Loading...' }) => {
  return (
    <div className="loading-container" role="status" aria-live="polite">
      <div className="loading-spinner" aria-hidden="true">
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <span className="spinner-icon">🏥</span>
      </div>
      <p className="loading-text">{message}</p>
    </div>
  )
}

export default Loading
