import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, lazy, Suspense } from 'react'
import { ThemeProvider } from './context/ThemeContext'
import { HospitalProvider } from './context/HospitalContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import Loading from './components/Loading'

const Home = lazy(() => import('./pages/Home'))
const Doctors = lazy(() => import('./pages/Doctors'))
const DoctorDetails = lazy(() => import('./pages/DoctorDetails'))
const Appointment = lazy(() => import('./pages/Appointment'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Contact = lazy(() => import('./pages/Contact'))
const NotFound = lazy(() => import('./pages/NotFound'))

const ScrollToTopOnNavigate = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export const AppRoutes = () => (
  <Suspense fallback={<Loading />}>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/doctors" element={<Doctors />} />
      <Route path="/doctors/:id" element={<DoctorDetails />} />
      <Route path="/appointment" element={<Appointment />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
)

function App() {
  return (
    <ThemeProvider>
      <HospitalProvider>
        <Router>
          <a href="#main-content" className="skip-link">Skip to main content</a>
          <ScrollToTopOnNavigate />
          <Navbar />
          <main id="main-content">
            <AppRoutes />
          </main>
          <Footer />
          <ScrollToTop />
        </Router>
      </HospitalProvider>
    </ThemeProvider>
  )
}

export default App
