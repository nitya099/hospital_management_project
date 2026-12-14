import { useState, useEffect, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchDoctorById } from '../services/api'
import PageHeaderBg from '../components/PageHeaderBg'
import Loading from '../components/Loading'
import StatusBanner from '../components/StatusBanner'
import './DoctorDetails.css'

/**
 * DoctorDetails page demonstrates dynamic routing using URL parameters (/doctors/:id)
 * and fetching a single resource asynchronously from the REST API.
 */
const DoctorDetails = () => {
  const { id } = useParams()
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadDoctor = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchDoctorById(id)
      setDoctor(data)
    } catch (err) {
      setError(err.message || 'Unable to load doctor profile.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadDoctor()
  }, [loadDoctor])

  return (
    <div className="doctor-details-page">
      <header className="page-header">
        <PageHeaderBg />
        <div className="container">
          <h1>{doctor ? doctor.name : 'Doctor Profile'}</h1>
          <p>{doctor ? doctor.specialization : 'Specialist clinical profile and schedule'}</p>
        </div>
      </header>

      <div className="container doctor-details-body">
        <div className="doctor-breadcrumb">
          <Link to="/doctors" className="btn btn-secondary btn-sm">
            ← Back to Doctors
          </Link>
        </div>

        {loading && <Loading message="Loading doctor details..." />}

        {!loading && error && (
          <StatusBanner
            variant="error"
            title="Doctor profile could not be loaded"
            message={error}
            actionLabel="Retry"
            onAction={loadDoctor}
          />
        )}

        {!loading && !error && doctor && (
          <article className="doctor-profile-card">
            <div className="doctor-profile-media">
              <img src={doctor.image} alt={`${doctor.name}, ${doctor.specialization}`} />
              <span
                className={`status-badge ${
                  doctor.availability === 'Available' ? 'available' : 'unavailable'
                }`}
              >
                {doctor.availability}
              </span>
            </div>

            <div className="doctor-profile-content">
              <div className="doctor-profile-top">
                <div>
                  <h2>{doctor.name}</h2>
                  <p className="doctor-profile-spec">{doctor.specialization}</p>
                </div>
                <div className="doctor-profile-rating" aria-label={`Rated ${doctor.rating} out of 5`}>
                  ⭐ {doctor.rating} / 5.0
                </div>
              </div>

              {doctor.bio && <p className="doctor-profile-bio">{doctor.bio}</p>}

              <dl className="doctor-profile-meta">
                <div>
                  <dt>Experience</dt>
                  <dd>{doctor.experience}</dd>
                </div>
                <div>
                  <dt>Schedule</dt>
                  <dd>{doctor.schedule}</dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>{doctor.location}</dd>
                </div>
                <div>
                  <dt>Consultation Fee</dt>
                  <dd>${doctor.consultationFee || 150}</dd>
                </div>
                {doctor.education && (
                  <div>
                    <dt>Education</dt>
                    <dd>{doctor.education}</dd>
                  </div>
                )}
                {doctor.languages && (
                  <div>
                    <dt>Languages</dt>
                    <dd>{doctor.languages.join(', ')}</dd>
                  </div>
                )}
                <div>
                  <dt>Email</dt>
                  <dd><a href={`mailto:${doctor.email}`}>{doctor.email}</a></dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd><a href={`tel:${doctor.phone}`}>{doctor.phone}</a></dd>
                </div>
              </dl>

              <div className="doctor-profile-actions">
                <Link
                  to={`/appointment?doctor=${encodeURIComponent(doctor.name)}`}
                  className="btn btn-primary"
                >
                  📅 Book Appointment with {doctor.name.split(' ')[1] || doctor.name}
                </Link>
                <Link to="/contact" className="btn btn-secondary">
                  Ask a Question
                </Link>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  )
}

export default DoctorDetails
