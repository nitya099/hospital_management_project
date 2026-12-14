import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useHospital } from '../context/HospitalContext'
import { formatDateBadge } from '../utils/validators'
import Loading from '../components/Loading'
import StatusBanner from '../components/StatusBanner'
import './Dashboard.css'

/**
 * Single-page patient dashboard (no tabs / nested routes).
 * Sections: profile + stats, appointments, prescriptions, medical records.
 * All data comes from HospitalContext (REST API via json-server).
 */
const Dashboard = () => {
  const {
    patient,
    stats,
    appointments,
    appointmentsLoading,
    appointmentsError,
    loadAppointments,
    prescriptions,
    records,
    dashboardLoading,
    dashboardError,
    loadDashboardData,
    cancelAppointment,
    requestPrescriptionRefill,
  } = useHospital()

  const [busyKey, setBusyKey] = useState(null)
  const [feedback, setFeedback] = useState(null)

  // Runs an async action, shows a success/error message and disables the clicked button meanwhile.
  const runAction = async (key, action, successMessage) => {
    setBusyKey(key)
    setFeedback(null)
    try {
      await action()
      setFeedback({ variant: 'success', message: successMessage })
    } catch (error) {
      setFeedback({ variant: 'error', message: error.message || 'Something went wrong. Please try again.' })
    } finally {
      setBusyKey(null)
    }
  }

  const handleCancel = (apt) =>
    runAction(`apt-${apt.id}`, () => cancelAppointment(apt.id), 'Appointment cancelled and removed.')

  const handleRefill = (rx) =>
    runAction(
      `rx-${rx.id}`,
      () => requestPrescriptionRefill(rx.id),
      `Refill request submitted for ${rx.medicine}.`
    )

  if (dashboardLoading) {
    return (
      <div className="dash">
        <div className="container">
          <Loading message="Loading patient dashboard..." />
        </div>
      </div>
    )
  }

  if (dashboardError || !patient) {
    return (
      <div className="dash">
        <div className="container">
          <StatusBanner
            variant="error"
            title="Unable to load dashboard data"
            message={`${dashboardError || 'Patient data not found.'} Please verify JSON Server is running on port 3001.`}
            actionLabel="Retry"
            onAction={loadDashboardData}
          />
        </div>
      </div>
    )
  }

  const statCards = [
    { label: 'Upcoming', value: stats.upcoming, color: 'blue' },
    { label: 'Completed', value: stats.completed, color: 'green' },
    { label: 'Active Meds', value: stats.activeMeds, color: 'purple' },
    { label: 'Records', value: stats.totalRecords, color: 'orange' },
  ]

  return (
    <div className="dash">
      <div className="container">
        {/* ---------- Profile ---------- */}
        <section className="dash-profile" aria-label="Patient profile">
          <img src={patient.image} alt={patient.name} className="dash-avatar" />
          <div className="dash-profile-info">
            <h1>Welcome back, {patient.name.split(' ')[0]} 👋</h1>
            <p>{patient.id} · Demo Patient Portal</p>
            <div className="dash-tags">
              <span>{patient.bloodGroup}</span>
              <span>{patient.age} yrs</span>
              <span>{patient.gender}</span>
            </div>
          </div>
          <Link to="/appointment" className="btn btn-primary btn-sm">
            + Book Appointment
          </Link>
        </section>

        {/* ---------- Stats ---------- */}
        <div className="dash-stats" aria-label="Summary">
          {statCards.map(({ label, value, color }) => (
            <div key={label} className={`dash-stat ${color}`}>
              <span>{value}</span>
              <p>{label}</p>
            </div>
          ))}
        </div>

        {feedback && <StatusBanner variant={feedback.variant} message={feedback.message} />}

        <div className="dash-grid">
          {/* ---------- Appointments ---------- */}
          <section className="dash-card" aria-labelledby="dash-apt-heading">
            <h2 id="dash-apt-heading">My Appointments</h2>

            {appointmentsLoading && <Loading message="Loading appointments..." />}

            {!appointmentsLoading && appointmentsError && (
              <StatusBanner
                variant="error"
                title="Could not load appointments"
                message={appointmentsError}
                actionLabel="Retry"
                onAction={loadAppointments}
              />
            )}

            {!appointmentsLoading && !appointmentsError && appointments.length === 0 && (
              <StatusBanner
                variant="empty"
                title="No appointments yet"
                message="Book your first visit with one of our specialists."
              />
            )}

            {!appointmentsLoading && !appointmentsError && appointments.length > 0 && (
              <ul className="dash-list">
                {appointments.map(apt => {
                  const { day, month } = formatDateBadge(apt.date)
                  const status = apt.status || 'Upcoming'
                  return (
                    <li key={apt.id} className="dash-item">
                      <div className="dash-date" aria-hidden="true">
                        <strong>{day}</strong>
                        <small>{month}</small>
                      </div>
                      <div className="dash-item-body">
                        <strong>{apt.doctor}</strong>
                        <p>{apt.specialization} · {apt.date}, {apt.time}</p>
                      </div>
                      <span className={`dash-pill ${status.toLowerCase()}`}>{status}</span>
                      {status === 'Upcoming' && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleCancel(apt)}
                          disabled={busyKey === `apt-${apt.id}`}
                        >
                          {busyKey === `apt-${apt.id}` ? 'Removing...' : 'Cancel'}
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {/* ---------- Prescriptions ---------- */}
          <section className="dash-card" aria-labelledby="dash-rx-heading">
            <h2 id="dash-rx-heading">My Prescriptions</h2>

            {prescriptions.length === 0 ? (
              <StatusBanner
                variant="empty"
                title="No prescriptions available"
                message="Prescriptions assigned by your doctor will appear here."
              />
            ) : (
              <ul className="dash-list">
                {prescriptions.map(rx => (
                  <li key={rx.id} className="dash-item dash-item-column">
                    <div className="dash-rx-top">
                      <div className="dash-item-body">
                        <strong>{rx.medicine}</strong>
                        <p>{rx.dosage} · {rx.time} · {rx.duration}</p>
                      </div>
                      <span className={`dash-pill ${rx.status.toLowerCase()}`}>{rx.status}</span>
                    </div>
                    <div
                      className="dash-progress"
                      role="progressbar"
                      aria-label={`${rx.medicine} course progress`}
                      aria-valuenow={rx.progress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div className="dash-progress-fill" style={{ width: `${rx.progress}%` }} />
                    </div>
                    {rx.status === 'Active' && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={rx.refillRequested || busyKey === `rx-${rx.id}`}
                        onClick={() => handleRefill(rx)}
                      >
                        {rx.refillRequested ? 'Refill Requested ✓' : 'Request Refill'}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* ---------- Medical records ---------- */}
        <section className="dash-card" aria-labelledby="dash-rec-heading">
          <h2 id="dash-rec-heading">Medical Records</h2>

          {records.length === 0 ? (
            <StatusBanner
              variant="empty"
              title="No medical records found"
              message="Your reports and checkups will appear here."
            />
          ) : (
            <ul className="dash-list">
              {records.map(record => (
                <li key={record.id} className="dash-item">
                  <div className="dash-item-body">
                    <strong>{record.title}</strong>
                    <p>{record.type} · {record.date} · {record.doctor}</p>
                  </div>
                  <span className="dash-result">{record.result}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

export default Dashboard