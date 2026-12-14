import { useState, useMemo, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { specializations } from '../data'
import { useHospital } from '../context/HospitalContext'
import DoctorCard from '../components/DoctorCard'
import PageHeaderBg from '../components/PageHeaderBg'
import Loading from '../components/Loading'
import StatusBanner from '../components/StatusBanner'
import './Doctors.css'

const Doctors = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialSpec = searchParams.get('specialization') || 'All'

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState(initialSpec)
  const [availabilityFilter, setAvailabilityFilter] = useState('All')

  const { doctors, doctorsLoading, doctorsError, loadDoctors } = useHospital()
  const filterOptions = useMemo(() => ['All', ...specializations], [])

  useEffect(() => {
    const paramSpec = searchParams.get('specialization')
    if (paramSpec) setFilter(paramSpec)
  }, [searchParams])

  const handleFilterChange = useCallback((spec) => {
    setFilter(spec)
    if (spec === 'All') {
      searchParams.delete('specialization')
      setSearchParams(searchParams, { replace: true })
    } else {
      setSearchParams({ specialization: spec }, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const handleResetFilters = useCallback(() => {
    setSearch('')
    setAvailabilityFilter('All')
    handleFilterChange('All')
  }, [handleFilterChange])

  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLowerCase()
    return doctors.filter(doc => {
      const matchesSearch =
        !query ||
        doc.name.toLowerCase().includes(query) ||
        doc.specialization.toLowerCase().includes(query) ||
        (doc.location && doc.location.toLowerCase().includes(query))
      const matchesFilter = filter === 'All' || doc.specialization === filter
      const matchesAvailability =
        availabilityFilter === 'All' || doc.availability === availabilityFilter
      return matchesSearch && matchesFilter && matchesAvailability
    })
  }, [doctors, search, filter, availabilityFilter])

  return (
    <div className="doctors-page">
      <header className="page-header">
        <PageHeaderBg />
        <div className="container">
          <h1>Our Doctors</h1>
          <p>Meet our team of experienced medical professionals</p>
        </div>
      </header>

      <section className="container" aria-label="Doctor directory">
        <div className="doctors-toolbar">
          <div className="doctors-controls-row">
            <div className="search-box">
              <label htmlFor="doctor-search" className="sr-only">
                Search doctors by name, specialization, or location
              </label>
              <span className="search-icon" aria-hidden="true">🔍</span>
              <input
                id="doctor-search"
                type="search"
                placeholder="Search doctors by name, specialization, or city..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="availability-filter">
              <label htmlFor="availability-select">Availability:</label>
              <select
                id="availability-select"
                value={availabilityFilter}
                onChange={e => setAvailabilityFilter(e.target.value)}
              >
                <option value="All">All Statuses</option>
                <option value="Available">Available Now</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
          </div>

          <div className="filter-buttons" role="group" aria-label="Filter by specialization">
            {filterOptions.map(spec => (
              <button
                key={spec}
                type="button"
                className={`filter-btn ${filter === spec ? 'active' : ''}`}
                aria-pressed={filter === spec}
                onClick={() => handleFilterChange(spec)}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>

        {doctorsLoading && <Loading message="Fetching doctors from server..." />}

        {!doctorsLoading && doctorsError && (
          <StatusBanner
            variant="error"
            title="Unable to load doctors"
            message={`${doctorsError} Ensure JSON Server is running (npm run server).`}
            actionLabel="Retry"
            onAction={loadDoctors}
          />
        )}

        {!doctorsLoading && !doctorsError && (
          <>
            <div className="doctors-result-info">
              <p>
                Showing <strong>{filteredDoctors.length}</strong> doctor
                {filteredDoctors.length !== 1 ? 's' : ''}
              </p>
            </div>

            <div className="doctors-page-grid">
              {filteredDoctors.length > 0 ? (
                filteredDoctors.map(doctor => (
                  <DoctorCard key={doctor.id} doctor={doctor} />
                ))
              ) : (
                <div className="no-results">
                  <StatusBanner
                    variant="empty"
                    title="No doctors found"
                    message="Try adjusting your search query or specialization filters."
                    actionLabel="Clear Filters"
                    onAction={handleResetFilters}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  )
}

export default Doctors
