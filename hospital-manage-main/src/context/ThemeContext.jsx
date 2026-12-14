import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const ThemeContext = createContext(null)

/**
 * Custom hook to access theme state (darkMode) and toggleTheme callback.
 */
export const useTheme = () => useContext(ThemeContext)

/**
 * ThemeProvider persists ONLY the user's dark/light mode UI preference
 * in browser localStorage. All hospital records live in the REST API.
 */
export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('darkMode')
      return saved ? JSON.parse(saved) : false
    } catch {
      return false
    }
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
    try {
      localStorage.setItem('darkMode', JSON.stringify(darkMode))
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [darkMode])

  const toggleTheme = useCallback(() => {
    setDarkMode(prev => !prev)
  }, [])

  return (
    <ThemeContext.Provider value={{ darkMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
