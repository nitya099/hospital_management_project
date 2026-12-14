import { useState, useMemo, useCallback, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { TIME_SLOTS } from '../data'
import { useHospital } from '../context/HospitalContext'
import { validateAppointmentForm, getTodayDateString } from '../utils/validators'
import PageHeaderBg from '../components/PageHeaderBg'
import StatusBanner from '../components/StatusBanner'
import './Appointment.css'

const INITIAL_FORM = {
  patientName: '',
  age: '',
  gender: '',
  phone: '',
  email: '',
  doctor: '',
  date: '',
  time: '',
  reason: '',
}

const Appointment = () => {
  const [searchParams] = useSearchParams()
  const preselectedDoctor = searchParams.get('doctor') || ''
  const { doctors, doctorsLoading, doctorsError, loadDoctors, bookAppointment } = useHospital()

  const [formData, setFormData] = useState({
    ...INITIAL_FORM,
    doctor: preselectedDoctor,
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [bookedAppointment, setBookedAppointment] = useState(null)

  const formRef = useRef(null)

  const availableDoctors = useMemo(
    () => doctors.filter(d => d.availability === 'Available'),
    [doctors]
  )

  const handleChange = useCallback((e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => (prev[name] ? { ...prev, [name]: '' } : prev))
    if (submitError) setSubmitError('')
  }, [submitError])

  const handleReset = useCallback(() => {
    setFormData(INITIAL_FORM)
    setErrors({})
    setSubmitError('')
    setBookedAppointment(null)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateAppointmentForm(formData)

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      const firstInvalidField = Object.keys(validationErrors)[0]
      const element = formRef.current?.querySelector(`[name="${firstInvalidField}"]`)
      element?.focus()
      return
    }

    setIsSubmitting(true)
    setSubmitError('')
    try {
      const saved = await bookAppointment(formData)
      setBookedAppointment(saved)
    } catch (error) {
      setSubmitError(
        error.message || 'Unable to book appointment. Please verify the API server is running.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  if (bookedAppointment) {
    return (
      <div className="appointment-page">
        <header className="page-header">
          <PageHeaderBg />
          <div className="container">
            <h1>Book Appointment</h1>
            <p>Schedule your visit with our expert doctors</p>
          </div>
        </header>

        <div className="container">
          <section className="success-message" role="status" aria-live="polite">
            <div className="success-icon" aria-hidden="true">✅</div>
            <h2>Appointment Booked Successfully!</h2>
            <div className="success-details">
              <p><strong>Reference ID:</strong> #{bookedAppointment.id}</p>
              <p><strong>Patient:</strong> {bookedAppointment.patientName}</p>
              <p><strong>Doctor:</strong> {bookedAppointment.doctor}</p>
              <p><strong>Date:</strong> {bookedAppointment.date}</p>
              <p><strong>Time:</strong> {bookedAppointment.time}</p>
            </div>
            <p className="success-note">
              Saved to the MediCare REST API. Please arrive 15 minutes before your appointment time.
            </p>
            <div className="success-actions">
              <Link to="/dashboard" className="btn btn-primary">
                View in Dashboard
              </Link>
              <button type="button" className="btn btn-secondary" onClick={handleReset}>
                Book Another Appointment
              </button>
            </div>
          </section>
        </div>
      </div>
    )
  }

  const today = getTodayDateString()

  return (
    <div className="appointment-page">
      <header className="page-header">
        <PageHeaderBg />
        <div className="container">
          <h1>Book Appointment</h1>
          <p>Schedule your visit with our expert doctors</p>
        </div>
      </header>

      <div className="container">
        <div className="appointment-wrapper">
          <section className="appointment-form-card" aria-labelledby="appointment-form-heading">
            <h2 id="appointment-form-heading">📋 Appointment Details</h2>

            {doctorsError && (
              <StatusBanner
                variant="error"
                title="Doctor list unavailable"
                message={doctorsError}
                actionLabel="Retry"
                onAction={loadDoctors}
              />
            )}

            {submitError && (
              <StatusBanner
                variant="error"
                title="Booking Failed"
                message={submitError}
              />
            )}

            <form ref={formRef} onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="patientName">Patient Name *</label>
                  <input
                    id="patientName"
                    type="text"
                    name="patientName"
                    value={formData.patientName}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    className={errors.patientName ? 'error' : ''}
                    aria-invalid={Boolean(errors.patientName)}
                    aria-describedby={errors.patientName ? 'patientName-error' : undefined}
                  />
                  {errors.patientName && (
                    <span id="patientName-error" className="error-text" role="alert">
                      {errors.patientName}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="age">Age *</label>
                  <input
                    id="age"
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="Enter age"
                    min="1"
                    max="120"
                    className={errors.age ? 'error' : ''}
                    aria-invalid={Boolean(errors.age)}
                    aria-describedby={errors.age ? 'age-error' : undefined}
                  />
                  {errors.age && (
                    <span id="age-error" className="error-text" role="alert">
                      {errors.age}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="gender">Gender *</label>
                  <select
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className={errors.gender ? 'error' : ''}
                    aria-invalid={Boolean(errors.gender)}
                    aria-describedby={errors.gender ? 'gender-error' : undefined}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  {errors.gender && (
                    <span id="gender-error" className="error-text" role="alert">
                      {errors.gender}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number *</label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className={errors.phone ? 'error' : ''}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'phone-error' : undefined}
                  />
                  {errors.phone && (
                    <span id="phone-error" className="error-text" role="alert">
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    className={errors.email ? 'error' : ''}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                  />
                  {errors.email && (
                    <span id="email-error" className="error-text" role="alert">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="doctor">Select Doctor *</label>
                  <select
                    id="doctor"
                    name="doctor"
                    value={formData.doctor}
                    onChange={handleChange}
                    disabled={doctorsLoading}
                    className={errors.doctor ? 'error' : ''}
                    aria-invalid={Boolean(errors.doctor)}
                    aria-describedby={errors.doctor ? 'doctor-error' : undefined}
                  >
                    <option value="">
                      {doctorsLoading ? 'Loading doctors...' : 'Choose a doctor'}
                    </option>
                    {availableDoctors.map(doc => (
                      <option key={doc.id} value={doc.name}>
                        {doc.name} - {doc.specialization}
                      </option>
                    ))}
                  </select>
                  {errors.doctor && (
                    <span id="doctor-error" className="error-text" role="alert">
                      {errors.doctor}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="date">Preferred Date *</label>
                  <input
                    id="date"
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    min={today}
                    className={errors.date ? 'error' : ''}
                    aria-invalid={Boolean(errors.date)}
                    aria-describedby={errors.date ? 'date-error' : undefined}
                  />
                  {errors.date && (
                    <span id="date-error" className="error-text" role="alert">
                      {errors.date}
                    </span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="time">Preferred Time *</label>
                  <select
                    id="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    className={errors.time ? 'error' : ''}
                    aria-invalid={Boolean(errors.time)}
                    aria-describedby={errors.time ? 'time-error' : undefined}
                  >
                    <option value="">Select time slot</option>
                    {TIME_SLOTS.map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  {errors.time && (
                    <span id="time-error" className="error-text" role="alert">
                      {errors.time}
                    </span>
                  )}
                </div>

                <div className="form-group full-width">
                  <label htmlFor="reason">Reason for Visit</label>
                  <textarea
                    id="reason"
                    name="reason"
                    value={formData.reason}
                    onChange={handleChange}
                    placeholder="Briefly describe your symptoms or reason for visit..."
                    rows="4"
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Booking Appointment...' : '📅 Book Appointment'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleReset} disabled={isSubmitting}>
                  Reset Form
                </button>
              </div>
            </form>
          </section>

          <aside className="appointment-info" aria-label="Hospital visiting information">
            <div className="info-card">
              <h3>🕐 Visiting Hours</h3>
              <ul>
                <li><strong>Mon - Fri:</strong> 9:00 AM - 7:00 PM</li>
                <li><strong>Saturday:</strong> 9:00 AM - 2:00 PM</li>
                <li><strong>Sunday:</strong> Emergency Only</li>
              </ul>
            </div>
            <div className="info-card">
              <h3>📞 Emergency Contact</h3>
              <p>For emergencies, call us directly:</p>
              <a href="tel:+15559110000" className="emergency-number">+1 (555) 911-0000</a>
              <p className="available-24">Available 24/7</p>
            </div>
            <div className="info-card">
              <h3>📋 What to Bring</h3>
              <ul>
                <li>✅ Valid ID proof</li>
                <li>✅ Previous medical records</li>
                <li>✅ Insurance card (if applicable)</li>
                <li>✅ List of current medications</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default Appointment
