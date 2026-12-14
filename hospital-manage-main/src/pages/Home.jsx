
import { useState, useEffect, useRef, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { services } from '../data'
import { useHospital } from '../context/HospitalContext'
import DoctorCard from '../components/DoctorCard'
import Loading from '../components/Loading'
import StatusBanner from '../components/StatusBanner'
import { HOSPITAL_BG } from '../heroImages'
import './Home.css'

const AnimatedCounter = ({ end, duration = 2000, suffix = '' }) => {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setIsVisible(true)
      return undefined
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true)
      },
      { threshold: 0.3 }
    )

    if (ref.current) observer.observe(ref.current)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isVisible) return undefined

    let start = 0
    const increment = end / (duration / 16)

    const timer = setInterval(() => {
      start += increment

      if (start >= end) {
        setCount(end)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)

    return () => clearInterval(timer)
  }, [isVisible, end, duration])

  return <span ref={ref}>{count}{suffix}</span>
}

const Home = () => {
  const {
    doctors,
    doctorsLoading,
    doctorsError,
    loadDoctors
  } = useHospital()

  const featuredDoctors = useMemo(
    () => doctors.filter(d => d.availability === 'Available').slice(0, 3),
    [doctors]
  )

  return (
    <div className="home">
      <section className="hero" aria-label="Hospital welcome">
        <div className="hero-bg-scroll" aria-hidden="true">
          <img src={HOSPITAL_BG} alt="" className="hero-bg-static" />
        </div>

        <div className="hero-overlay" aria-hidden="true"></div>

        <div className="hero-content container">
          <div className="hero-grid">
            <div className="hero-text">
              <p className="hero-greeting">Compassionate Care Starts Here 💙</p>

              <h1>
                Your Health Is Our <span className="highlight">Top Priority</span>
              </h1>

              <p className="hero-desc">
                We provide world-class healthcare with experienced doctors and modern facilities.
              </p>

              <div className="hero-features">
                <div className="hero-feature">
                  <span aria-hidden="true">🏥</span>
                  <div>
                    <strong>24/7 Emergency</strong>
                    <p>Round-the-clock care</p>
                  </div>
                </div>

                <div className="hero-feature">
                  <span aria-hidden="true">👨‍⚕️</span>
                  <div>
                    <strong>50+ Specialists</strong>
                    <p>Expert medical team</p>
                  </div>
                </div>

                <div className="hero-feature">
                  <span aria-hidden="true">🏆</span>
                  <div>
                    <strong>Award Winning</strong>
                    <p>Best Hospital 2024</p>
                  </div>
                </div>
              </div>

              <div className="hero-buttons">
                <Link to="/appointment" className="btn btn-primary">
                  Book Appointment
                </Link>

                <Link to="/doctors" className="btn btn-secondary hero-btn-secondary">
                  Meet Our Doctors
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-section" aria-label="Hospital highlights">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon" aria-hidden="true">👨‍⚕️</div>
              <div className="stat-number">
                <AnimatedCounter end={50} suffix="+" />
              </div>
              <p>Expert Doctors</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon" aria-hidden="true">🧑‍🤝‍🧑</div>
              <div className="stat-number">
                <AnimatedCounter end={10000} suffix="+" />
              </div>
              <p>Happy Patients</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon" aria-hidden="true">🏢</div>
              <div className="stat-number">
                <AnimatedCounter end={20} suffix="+" />
              </div>
              <p>Departments</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon" aria-hidden="true">🚑</div>
              <div className="stat-number">
                <AnimatedCounter end={24} suffix="/7" />
              </div>
              <p>Emergency Support</p>
            </div>
          </div>
        </div>
      </section>

      <section className="services-section">
        <div className="container">
          <div className="section-title">
            <h2>Our Services</h2>
            <p>Comprehensive healthcare services tailored to your needs</p>
            <div className="underline"></div>
          </div>

          <div className="services-grid">
            {services.map(service => (
              <article key={service.id} className="service-card">
                <div className="service-icon" aria-hidden="true">
                  {service.icon}
                </div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="doctors-section">
        <div className="container">
          <div className="section-title">
            <h2>Featured Doctors</h2>
            <p>Meet our team of highly qualified medical professionals</p>
            <div className="underline"></div>
          </div>

          {doctorsLoading && (
            <Loading message="Loading featured doctors..." />
          )}

          {!doctorsLoading && doctorsError && (
            <StatusBanner
              variant="error"
              title="Could not load doctors"
              message={`${doctorsError} Make sure the JSON Server API is running on port 3001.`}
              actionLabel="Retry"
              onAction={loadDoctors}
            />
          )}

          {!doctorsLoading && !doctorsError && featuredDoctors.length === 0 && (
            <StatusBanner
              variant="empty"
              title="No available doctors right now"
              message="Please check back later or view the full directory."
            />
          )}

          {!doctorsLoading && !doctorsError && featuredDoctors.length > 0 && (
            <div className="doctors-grid">
              {featuredDoctors.map(doctor => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}

          <div className="section-cta">
            <Link to="/doctors" className="btn btn-primary">
              View All Doctors
            </Link>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <span className="cta-icon" aria-hidden="true">🚑</span>

            <h2>Need Immediate Medical Attention?</h2>

            <p>
              Our emergency team is available 24/7 to provide you with the best care possible.
            </p>

            <div className="cta-buttons">
              <a href="tel:+15559110000" className="btn btn-primary">
                Call Emergency
              </a>

              <Link to="/appointment" className="btn btn-secondary">
                Book Appointment
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home