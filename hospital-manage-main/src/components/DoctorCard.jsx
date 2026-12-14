import { Link } from 'react-router-dom'
import './DoctorCard.css'

const DoctorCard = ({ doctor }) => {
  const { id, name, specialization, experience, availability, rating, schedule, image } = doctor
  const isAvailable = availability === 'Available'

  return (
    <article className="doctor-card">
      <div className="doctor-image">
        <img src={image} alt={`${name}, ${specialization}`} loading="lazy" />
        <span className={`status-badge ${isAvailable ? 'available' : 'unavailable'}`}>
          {availability}
        </span>
      </div>
      <div className="doctor-info">
        <h3>{name}</h3>
        <p className="specialization">{specialization}</p>
        <div className="doctor-meta">
          <span>⏱️ {experience}</span>
          <span>⭐ {rating}</span>
        </div>
        <p className="doctor-schedule">{schedule}</p>
        <div className="doctor-actions">
          <Link
            to={`/appointment?doctor=${encodeURIComponent(name)}`}
            className="btn btn-primary btn-sm"
          >
            Book Now
          </Link>
          <Link
            to={`/doctors/${id}`}
            className="btn btn-secondary btn-sm"
          >
            View Profile
          </Link>
        </div>
      </div>
    </article>
  )
}

export default DoctorCard
