import { useState, useEffect } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from './firebase'
import './App.css'
import Login from './components/login'
import UserList from './components/UserList'
import EventManagement from './components/EventManagement/EventManagement'
import EventDetails from './components/EventDetails/EventDetails'
import Reports from './components/Reports/Reports'
import VolunteerDetails from './components/VolunteerDetails/VolunteerDetails'

const SCREENS = {
  USERS: 'users',
  EVENTS: 'events',
  EVENT_DETAILS: 'eventDetails',
  REPORTS: 'reports',
  VOLUNTEER_DETAILS: 'volunteerDetails',
}

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeScreen, setActiveScreen] = useState(SCREENS.USERS)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [selectedVolunteer, setSelectedVolunteer] = useState(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const handleLogout = async () => {
    try {
      await signOut(auth)
      setActiveScreen(SCREENS.USERS)
      setSelectedEvent(null)
      setSelectedVolunteer(null)
    } catch (error) {
      console.error('Error logging out:', error)
    }
  }

  const handleOpenUserList = () => {
    setSelectedEvent(null)
    setSelectedVolunteer(null)
    setActiveScreen(SCREENS.USERS)
  }

  const handleOpenEvents = () => {
    setSelectedEvent(null)
    setSelectedVolunteer(null)
    setActiveScreen(SCREENS.EVENTS)
  }

  const handleOpenReports = () => {
    setSelectedEvent(null)
    setSelectedVolunteer(null)
    setActiveScreen(SCREENS.REPORTS)
  }

  const handleOpenEventDetails = (eventItem) => {
    setSelectedEvent(eventItem)
    setSelectedVolunteer(null)
    setActiveScreen(SCREENS.EVENT_DETAILS)
  }

  const handleOpenVolunteerDetails = (volunteer) => {
    setSelectedVolunteer(volunteer)
    setSelectedEvent(null)
    setActiveScreen(SCREENS.VOLUNTEER_DETAILS)
  }

  const getNavButtonStyle = (screenName) => {
    const isActive = activeScreen === screenName

    return {
      margin: 0,
      borderColor: isActive ? 'var(--accent-border)' : 'transparent',
      boxShadow: isActive ? 'var(--shadow)' : 'none',
    }
  }

  const renderCurrentScreen = () => {
    if (activeScreen === SCREENS.EVENT_DETAILS) {
      return (
        <EventDetails
          event={selectedEvent}
          onBack={handleOpenEvents}
        />
      )
    }

    if (activeScreen === SCREENS.EVENTS) {
      return (
        <EventManagement
          onOpenEventDetails={handleOpenEventDetails}
        />
      )
    }

    if (activeScreen === SCREENS.REPORTS) {
      return <Reports />
    }

    if (activeScreen === SCREENS.VOLUNTEER_DETAILS) {
      return (
        <VolunteerDetails
          volunteer={selectedVolunteer}
          onBack={handleOpenUserList}
        />
      )
    }

    return (
      <UserList
        onOpenVolunteerDetails={handleOpenVolunteerDetails}
      />
    )
  }

  if (loading) {
    return (
      <div id="center">
        <div className="counter">Loading...</div>
      </div>
    )
  }

  return (
    <div style={{ width: '100%', padding: '20px', boxSizing: 'border-box' }}>
      {user ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <header
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '16px',
              flexWrap: 'wrap',
              paddingBottom: '20px',
              borderBottom: '1px solid var(--border)',
            }}
          >
            <div style={{ textAlign: 'left' }}>
              <h2 style={{ margin: 0 }}>Welcome, {user.email}</h2>
              <p style={{ marginTop: '6px', color: 'var(--text)' }}>
                בחר מסך לניהול המערכת
              </p>
            </div>

            <button className="counter" onClick={handleLogout} style={{ margin: 0 }}>
              Logout
            </button>
          </header>

          <nav
            style={{
              display: 'flex',
              gap: '10px',
              flexWrap: 'wrap',
              justifyContent: 'center',
              paddingBottom: '10px',
              borderBottom: '1px solid var(--border)',
            }}
            aria-label="ניווט בין מסכי המערכת"
          >
            <button
              type="button"
              className="counter"
              onClick={handleOpenUserList}
              style={getNavButtonStyle(SCREENS.USERS)}
            >
              רשימת מתנדבים
            </button>

            <button
              type="button"
              className="counter"
              onClick={handleOpenEvents}
              style={getNavButtonStyle(SCREENS.EVENTS)}
            >
              ניהול אירועים
            </button>

            <button
              type="button"
              className="counter"
              onClick={handleOpenReports}
              style={getNavButtonStyle(SCREENS.REPORTS)}
            >
              דוחות
            </button>

            {selectedEvent && (
              <button
                type="button"
                className="counter"
                onClick={() => setActiveScreen(SCREENS.EVENT_DETAILS)}
                style={getNavButtonStyle(SCREENS.EVENT_DETAILS)}
              >
                פרטי אירוע
              </button>
            )}

            {selectedVolunteer && (
              <button
                type="button"
                className="counter"
                onClick={() => setActiveScreen(SCREENS.VOLUNTEER_DETAILS)}
                style={getNavButtonStyle(SCREENS.VOLUNTEER_DETAILS)}
              >
                פרטי מתנדב
              </button>
            )}
          </nav>

          {renderCurrentScreen()}
        </div>
      ) : (
        <div id="center">
          <Login />
        </div>
      )}
    </div>
  )
}

export default App
