import { useState, useCallback } from 'react'
import { submitContactMessage } from '../services/api'
import { validateContactForm } from '../utils/validators'
import PageHeaderBg from '../components/PageHeaderBg'
import StatusBanner from '../components/StatusBanner'
import './Contact.css'

const INITIAL_CONTACT = {
  name: '',
  email: '',
  subject: '',
  message: '',
}

const Contact = () => {
  const [formData, setFormData] = useState(INITIAL_CONTACT)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => (prev[name] ? { ...prev, [name]: '' } : prev))
    if (submitError) setSubmitError('')
  }, [submitError])

  const handleReset = useCallback(() => {
    setSubmitted(false)
    setFormData(INITIAL_CONTACT)
    setErrors({})
    setSubmitError('')
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateContactForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setIsSubmitting(true)
    setSubmitError('')
    try {
      await submitContactMessage(formData)
      setSubmitted(true)
    } catch (error) {
      setSubmitError(
        error.message || 'Unable to send message. Please make sure the API server is running.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="contact-page">
      <header className="page-header">
        <PageHeaderBg />
        <div className="container">
          <h1>Contact Us</h1>
          <p>We&apos;d love to hear from you. Get in touch with us!</p>
        </div>
      </header>

      <div className="container">
        <div className="contact-grid">
          <section className="contact-info-section" aria-label="Hospital contact details">
            <h2>Get In Touch</h2>
            <p className="contact-intro">
              Have questions or need assistance? Reach out to us through any of the following channels.
            </p>

            <div className="contact-cards">
              <div className="contact-card">
                <span className="cc-icon" aria-hidden="true">📍</span>
                <div>
                  <h4>Our Address</h4>
                  <p>123 Health Street, Medical City, MC 56789</p>
                </div>
              </div>

              <div className="contact-card">
                <span className="cc-icon" aria-hidden="true">📞</span>
                <div>
                  <h4>Phone Number</h4>
                  <p><a href="tel:+15551234567">+1 (555) 123-4567</a></p>
                </div>
              </div>

              <div className="contact-card">
                <span className="cc-icon" aria-hidden="true">📧</span>
                <div>
                  <h4>Email Address</h4>
                  <p><a href="mailto:info@medicare.com">info@medicare.com</a></p>
                </div>
              </div>

              <div className="contact-card">
                <span className="cc-icon" aria-hidden="true">⏰</span>
                <div>
                  <h4>Working Hours</h4>
                  <p>Mon - Fri: 8:00 AM - 8:00 PM</p>
                  <p>Sat: 9:00 AM - 2:00 PM</p>
                </div>
              </div>
            </div>

            <div className="emergency-section">
              <div className="emergency-card">
                <span className="emergency-icon" aria-hidden="true">🚑</span>
                <div>
                  <h4>Emergency Helpline</h4>
                  <a href="tel:+15559110000" className="emergency-phone">+1 (555) 911-0000</a>
                  <p>Available 24/7 for emergencies</p>
                </div>
              </div>
            </div>

            <div className="map-placeholder">
              <div className="map-overlay">
                <span className="map-icon" aria-hidden="true">🗺️</span>
                <p>123 Health Street, Medical City</p>
                <p className="map-sub">Hospital Main Campus &amp; Emergency Wing</p>
              </div>
            </div>
          </section>

          <section className="contact-form-section" aria-labelledby="contact-form-heading">
            <div className="contact-form-card">
              <h2 id="contact-form-heading">📝 Send Us a Message</h2>

              {submitError && (
                <StatusBanner
                  variant="error"
                  title="Message Could Not Be Sent"
                  message={submitError}
                />
              )}

              {submitted ? (
                <div className="contact-success" role="status" aria-live="polite">
                  <span className="success-check" aria-hidden="true">✅</span>
                  <h3>Message Sent Successfully!</h3>
                  <p>Thank you for reaching out. Your inquiry has been saved and our team will respond within 24 hours.</p>
                  <button type="button" className="btn btn-primary" onClick={handleReset}>
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="form-group">
                    <label htmlFor="contact-name">Your Name *</label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your name"
                      className={errors.name ? 'error' : ''}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                    />
                    {errors.name && (
                      <span id="contact-name-error" className="error-text" role="alert">
                        {errors.name}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="contact-email">Email Address *</label>
                    <input
                      id="contact-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Enter your email"
                      className={errors.email ? 'error' : ''}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                    />
                    {errors.email && (
                      <span id="contact-email-error" className="error-text" role="alert">
                        {errors.email}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="contact-subject">Subject *</label>
                    <select
                      id="contact-subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      className={errors.subject ? 'error' : ''}
                      aria-invalid={Boolean(errors.subject)}
                      aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                    >
                      <option value="">Select a subject</option>
                      <option value="general">General Inquiry</option>
                      <option value="appointment">Appointment Query</option>
                      <option value="feedback">Feedback</option>
                      <option value="complaint">Complaint</option>
                      <option value="other">Other</option>
                    </select>
                    {errors.subject && (
                      <span id="contact-subject-error" className="error-text" role="alert">
                        {errors.subject}
                      </span>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="contact-message">Your Message *</label>
                    <textarea
                      id="contact-message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Type your message here..."
                      rows="5"
                      className={errors.message ? 'error' : ''}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    />
                    {errors.message && (
                      <span id="contact-message-error" className="error-text" role="alert">
                        {errors.message}
                      </span>
                    )}
                  </div>

                  <button type="submit" className="btn btn-primary submit-btn" disabled={isSubmitting}>
                    {isSubmitting ? 'Sending Message...' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default Contact
