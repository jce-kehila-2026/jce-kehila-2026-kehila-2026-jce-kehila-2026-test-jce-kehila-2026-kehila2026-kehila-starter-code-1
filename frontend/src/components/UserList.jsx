import { useEffect, useState } from 'react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'
import './UserList.css'

function getFullName(user) {
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim()

  return fullName || user.name || 'Unnamed User'
}

function getInitial(user) {
  return (getFullName(user) || user.email || 'U').charAt(0).toUpperCase()
}

function UserList({ onOpenVolunteerDetails }) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'users'))
        const userList = querySnapshot.docs.map((documentSnapshot) => ({
          id: documentSnapshot.id,
          ...documentSnapshot.data(),
        }))

        setUsers(userList)
      } catch (err) {
        console.error('Error fetching users:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  // Opens Screen 14 with the selected volunteer.
  const handleOpenDetails = (user) => {
    if (typeof onOpenVolunteerDetails === 'function') {
      onOpenVolunteerDetails(user)
      return
    }

    window.alert('מסך פרטי מתנדב יחובר בשלב הבא.')
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="user-list-container">
        <div className="empty-state" style={{ color: '#e74c3c' }}>
          <strong>Error loading users:</strong>
          <br />
          {error}
          <br />
          <br />
          <small>
            Check your browser console for more details. Usually this is a Firebase Security Rules issue.
          </small>
        </div>
      </div>
    )
  }

  return (
    <div className="user-list-container">
      <div className="user-list-header">
        <h3>User Directory</h3>
        <span className="user-badge">
          {users.length} Users
        </span>
      </div>

      {users.length === 0 ? (
        <div className="empty-state">
          No users found in the directory.
        </div>
      ) : (
        <ul className="user-list">
          {users.map((user) => (
            <li key={user.id} className="user-item">
              <div className="user-info">
                <div className="user-avatar">
                  {getInitial(user)}
                </div>

                <div className="user-details">
                  <div className="user-name">
                    {getFullName(user)}
                  </div>

                  <div className="user-email">
                    {user.phone || user.email || user.id}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="user-details-button"
                onClick={() => handleOpenDetails(user)}
              >
                פרטים
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default UserList
