import { Link } from 'react-router-dom'
import './Footer.css'

const Footer = () => {
  const departments = [
    { label: 'Cardiology', spec: 'Cardiologist' },
    { label: 'Neurology', spec: 'Neurologist' },
    { label: 'Orthopedics', spec: 'Orthopedic Surgeon' },
    { label: 'Pediatrics', spec: 'Pediatrician' },
    { label: 'Dermatology', spec: 'Dermatologist' },
  ]

  return (
    <footer className="footer">
      <div className="footer-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 100" preserveAspectRatio="none">
          <path d="M0,40 C360,100 720,0 1080,60 C1260,80 1380,40 1440,40 L1440,100 L0,100 Z" fill="currentColor" />
        </svg>
      </div>
      <div className="footer-content container">
        <div className="footer-grid">
          <div className="footer-section">
            <h3><span className="logo-icon" aria-hidden="true">🏥</span> MediCare Hospital</h3>
            <p>Providing world-class healthcare services with compassion and excellence since 1995.</p>
            <div className="social-links" aria-label="Quick hospital links">
              <Link to="/doctors" className="social-link" aria-label="Browse specialists">👨‍⚕️</Link>
              <Link to="/appointment" className="social-link" aria-label="Book appointment">📅</Link>
              <Link to="/dashboard" className="social-link" aria-label="Patient dashboard">📊</Link>
              <Link to="/contact" className="social-link" aria-label="Contact hospital">💬</Link>
            </div>
          </div>

          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/doctors">Our Doctors</Link></li>
              <li><Link to="/appointment">Book Appointment</Link></li>
              <li><Link to="/dashboard">Patient Dashboard</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Departments</h4>
            <ul>
              {departments.map(({ label, spec }) => (
                <li key={label}>
                  <Link to={`/doctors?specialization=${encodeURIComponent(spec)}`}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-section">
            <h4>Contact Info</h4>
            <ul className="contact-info">
              <li>📍 123 Health Street, Medical City, MC 56789</li>
              <li><a href="tel:+15551234567">📞 +1 (555) 123-4567</a></li>
              <li><a href="mailto:info@medicare.com">📧 info@medicare.com</a></li>
              <li><a href="tel:+15559110000">🚑 Emergency: +1 (555) 911-0000</a></li>
              <li>⏰ 24/7 Emergency Services</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} MediCare Hospital. All rights reserved. Demo educational portal.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
