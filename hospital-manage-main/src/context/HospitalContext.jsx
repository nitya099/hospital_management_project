import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react'
import {
  fetchDoctors,
  fetchAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  fetchPatientProfile,
  fetchVitals,
  fetchMedicalRecords,
  createMedicalRecord,
  fetchPrescriptions,
  updatePrescription,
  fetchReminders,
  createReminder,
  updateReminder,
  fetchActivity,
} from '../services/api'
import { computeDashboardStats } from '../utils/validators'

const HospitalContext = createContext(null)

/**
 * Custom hook to consume shared Hospital state and REST API actions.
 */
export const useHospital = () => {
  const context = useContext(HospitalContext)
  if (!context) {
    throw new Error('useHospital must be used inside a HospitalProvider')
  }
  return context
}

/**
 * HospitalProvider centralizes shared application state (doctors, appointments,
 * patient profile, vitals, medical records, prescriptions, reminders)
 * synchronized with the JSON Server REST API.
 */
export const HospitalProvider = ({ children }) => {
  const [doctors, setDoctors] = useState([])
  const [doctorsLoading, setDoctorsLoading] = useState(true)
  const [doctorsError, setDoctorsError] = useState(null)

  const [appointments, setAppointments] = useState([])
  const [appointmentsLoading, setAppointmentsLoading] = useState(true)
  const [appointmentsError, setAppointmentsError] = useState(null)

  const [patient, setPatient] = useState(null)
  const [vitals, setVitals] = useState([])
  const [records, setRecords] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [reminders, setReminders] = useState([])
  const [activity, setActivity] = useState([])
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState(null)

  const loadDoctors = useCallback(async () => {
    setDoctorsLoading(true)
    setDoctorsError(null)
    try {
      const data = await fetchDoctors()
      setDoctors(Array.isArray(data) ? data : [])
    } catch (error) {
      setDoctorsError(error.message || 'Unable to load doctors from server.')
    } finally {
      setDoctorsLoading(false)
    }
  }, [])

  const loadAppointments = useCallback(async () => {
    setAppointmentsLoading(true)
    setAppointmentsError(null)
    try {
      const data = await fetchAppointments()
      setAppointments(Array.isArray(data) ? data : [])
    } catch (error) {
      setAppointmentsError(error.message || 'Unable to load appointments from server.')
    } finally {
      setAppointmentsLoading(false)
    }
  }, [])

  const loadDashboardData = useCallback(async () => {
    setDashboardLoading(true)
    setDashboardError(null)
    try {
      const [
        patientData,
        vitalsData,
        recordsData,
        prescriptionsData,
        remindersData,
        activityData,
      ] = await Promise.all([
        fetchPatientProfile(),
        fetchVitals(),
        fetchMedicalRecords(),
        fetchPrescriptions(),
        fetchReminders(),
        fetchActivity(),
      ])

      setPatient(patientData)
      setVitals(Array.isArray(vitalsData) ? vitalsData : [])
      setRecords(Array.isArray(recordsData) ? recordsData : [])
      setPrescriptions(Array.isArray(prescriptionsData) ? prescriptionsData : [])
      setReminders(Array.isArray(remindersData) ? remindersData : [])
      setActivity(Array.isArray(activityData) ? activityData : [])
    } catch (error) {
      setDashboardError(error.message || 'Unable to load patient dashboard data.')
    } finally {
      setDashboardLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDoctors()
    loadAppointments()
    loadDashboardData()
  }, [loadDoctors, loadAppointments, loadDashboardData])

  const bookAppointment = useCallback(async (formData) => {
    const selectedDoctor = doctors.find(doc => doc.name === formData.doctor)
    const payload = {
      ...formData,
      age: Number(formData.age),
      specialization: selectedDoctor?.specialization || 'General Consultation',
      status: 'Upcoming',
    }
    const created = await createAppointment(payload)
    setAppointments(prev => [...prev, created])
    return created
  }, [doctors])

  const modifyAppointment = useCallback(async (id, updates) => {
    const updated = await updateAppointment(id, updates)
    setAppointments(prev => prev.map(apt => (apt.id === id ? updated : apt)))
    return updated
  }, [])

  const cancelAppointment = useCallback(async (id) => {
    await deleteAppointment(id)
    setAppointments(prev => prev.filter(apt => apt.id !== id))
  }, [])

  const addMedicalRecord = useCallback(async (recordData) => {
    const created = await createMedicalRecord(recordData)
    setRecords(prev => [created, ...prev])
    return created
  }, [])

  const requestPrescriptionRefill = useCallback(async (id) => {
    const updated = await updatePrescription(id, { refillRequested: true })
    setPrescriptions(prev => prev.map(rx => (rx.id === id ? updated : rx)))
    return updated
  }, [])

  const addPrescriptionReminder = useCallback(async (prescription) => {
    const reminderText = `Take ${prescription.medicine} (${prescription.time})`
    const existing = reminders.find(r => r.text === reminderText)
    if (existing) {
      return { alreadyExists: true, reminder: existing }
    }
    const created = await createReminder({
      text: reminderText,
      time: prescription.time || 'Daily',
      done: false,
    })
    setReminders(prev => [...prev, created])
    return { alreadyExists: false, reminder: created }
  }, [reminders])

  const toggleReminder = useCallback(async (id) => {
    const target = reminders.find(r => r.id === id)
    if (!target) return null
    const updated = await updateReminder(id, { done: !target.done })
    setReminders(prev => prev.map(r => (r.id === id ? updated : r)))
    return updated
  }, [reminders])

  const stats = useMemo(
    () => computeDashboardStats(appointments, prescriptions, records),
    [appointments, prescriptions, records]
  )

  const value = useMemo(
    () => ({
      doctors,
      doctorsLoading,
      doctorsError,
      loadDoctors,
      appointments,
      appointmentsLoading,
      appointmentsError,
      loadAppointments,
      patient,
      vitals,
      records,
      prescriptions,
      reminders,
      activity,
      dashboardLoading,
      dashboardError,
      loadDashboardData,
      bookAppointment,
      modifyAppointment,
      cancelAppointment,
      addMedicalRecord,
      requestPrescriptionRefill,
      addPrescriptionReminder,
      toggleReminder,
      stats,
    }),
    [
      doctors,
      doctorsLoading,
      doctorsError,
      loadDoctors,
      appointments,
      appointmentsLoading,
      appointmentsError,
      loadAppointments,
      patient,
      vitals,
      records,
      prescriptions,
      reminders,
      activity,
      dashboardLoading,
      dashboardError,
      loadDashboardData,
      bookAppointment,
      modifyAppointment,
      cancelAppointment,
      addMedicalRecord,
      requestPrescriptionRefill,
      addPrescriptionReminder,
      toggleReminder,
      stats,
    ]
  )

  return (
    <HospitalContext.Provider value={value}>
      {children}
    </HospitalContext.Provider>
  )
}
