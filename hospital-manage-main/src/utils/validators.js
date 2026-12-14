/**
 * Form validation and formatting utilities for MediCare Hospital.
 * Demonstrates ES6+ features: const/let, arrow functions, destructuring,
 * spread/rest operators, template literals, and array methods.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_PATTERN = /^[\d\s()+-]{7,20}$/

/**
 * Validates the appointment booking form fields.
 * @param {object} formData - Controlled form state
 * @returns {object} Map of field names to error messages (empty object if valid)
 */
export const validateAppointmentForm = (formData) => {
  const { patientName, age, gender, phone, email, doctor, date, time } = formData
  const errors = {}

  if (!patientName?.trim()) {
    errors.patientName = 'Patient name is required'
  } else if (patientName.trim().length < 2) {
    errors.patientName = 'Patient name must be at least 2 characters'
  }

  const numericAge = Number(age)
  if (!age || Number.isNaN(numericAge) || numericAge < 1 || numericAge > 120) {
    errors.age = 'Please enter a valid age between 1 and 120'
  }

  if (!gender) {
    errors.gender = 'Please select a gender'
  }

  if (!phone?.trim()) {
    errors.phone = 'Phone number is required'
  } else if (!PHONE_PATTERN.test(phone.trim())) {
    errors.phone = 'Please enter a valid phone number'
  }

  if (email?.trim() && !EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'Please enter a valid email address'
  }

  if (!doctor) {
    errors.doctor = 'Please select a doctor'
  }

  const today = getTodayDateString()
  if (!date) {
    errors.date = 'Preferred date is required'
  } else if (date < today) {
    errors.date = 'Appointment date cannot be in the past'
  }

  if (!time) {
    errors.time = 'Preferred time slot is required'
  }

  return errors
}

/**
 * Validates the contact page form fields.
 */
export const validateContactForm = ({ name, email, subject, message }) => {
  const errors = {}

  if (!name?.trim() || name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters)'
  }

  if (!email?.trim() || !EMAIL_PATTERN.test(email.trim())) {
    errors.email = 'Please enter a valid email address'
  }

  if (!subject) {
    errors.subject = 'Please select a subject'
  }

  if (!message?.trim() || message.trim().length < 10) {
    errors.message = 'Message must be at least 10 characters'
  }

  return errors
}

/**
 * Validates adding a new medical record entry in the dashboard.
 */
export const validateMedicalRecordForm = ({ title, type, date, result, doctor }) => {
  const errors = {}

  if (!title?.trim()) errors.title = 'Record title is required'
  if (!type) errors.type = 'Record type is required'
  if (!date) errors.date = 'Record date is required'
  if (!result?.trim()) errors.result = 'Summary/result is required'
  if (!doctor?.trim()) errors.doctor = 'Doctor name is required'

  return errors
}

/**
 * Returns today's local date in YYYY-MM-DD format for <input type="date" min=...>.
 */
export const getTodayDateString = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into day & short month parts for UI cards.
 */
export const formatDateBadge = (isoDate) => {
  if (!isoDate) return { day: '--', month: '---' }
  const parsed = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return { day: '--', month: '---' }

  const day = String(parsed.getDate()).padStart(2, '0')
  const month = parsed.toLocaleString('en-US', { month: 'short' }).toUpperCase()
  return { day, month }
}

/**
 * Builds summary statistics from appointments, prescriptions, and records using reduce/filter.
 */
export const computeDashboardStats = (appointments = [], prescriptions = [], records = []) => {
  const statusCounts = appointments.reduce(
    (counts, apt) => {
      const key = (apt.status || 'Upcoming').toLowerCase()
      return { ...counts, [key]: (counts[key] || 0) + 1 }
    },
    { upcoming: 0, completed: 0, cancelled: 0 }
  )

  const activeMeds = prescriptions.filter(rx => rx.status === 'Active').length
  const completedMeds = prescriptions.filter(rx => rx.status === 'Completed').length

  return {
    upcoming: statusCounts.upcoming,
    completed: statusCounts.completed,
    cancelled: statusCounts.cancelled,
    totalAppointments: appointments.length,
    activeMeds,
    completedMeds,
    totalRecords: records.length,
  }
}
