import { Link } from 'react-router-dom'
import PageHeaderBg from '../components/PageHeaderBg'
import './NotFound.css'

const NotFound = () => {
  return (
    <div className="not-found-page">
      <header className="page-header">
        <PageHeaderBg />
        <div className="container">
          <h1>Page Not Found</h1>
          <p>The page you are looking for does not exist or has been moved.</p>
        </div>
      </header>

      <div className="container">
        <section className="not-found-card" aria-label="404 error details">
          <div className="not-found-code" aria-hidden="true">404</div>
          <h2>Oops! We couldn&apos;t find that page.</h2>
          <p>
            Please check the URL or use one of the quick links below to return to MediCare Hospital.
          </p>
          <div className="not-found-actions">
            <Link to="/" className="btn btn-primary">Return Home</Link>
            <Link to="/doctors" className="btn btn-secondary">Find a Doctor</Link>
            <Link to="/appointment" className="btn btn-secondary">Book Appointment</Link>
          </div>
        </section>
      </div>
    </div>
  )
}

export default NotFound
