import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { Avatar, Spinner } from '../ui'
import { CreateProjectModal } from '../modals/CreateProjectModal'
import { useProjects } from '../../hooks/useProjects'
import styles from './Sidebar.module.css'
export function Sidebar({ unreadCount }) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const { projects, loading, createProject } = useProjects()
  const [showCreate, setShowCreate] = useState(false)

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
            <rect x="9" y="3" width="6" height="4" rx="1" />
            <path d="M9 12h6M9 16h4" />
          </svg>
        </div>
        <span className={styles.logoText}>Taskflow</span>
      </div>

      <nav className={styles.nav}>
        <NavLink to="/" end className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ''}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          Home
        </NavLink>
        <NavLink to="/notifications" className={({ isActive }) => `${styles.navLink} ${isActive ? styles.navActive : ''}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 01-3.46 0" />
          </svg>
          Notifications
          {unreadCount > 0 && <span className={styles.badge}>{unreadCount > 9 ? '9+' : unreadCount}</span>}
        </NavLink>
      </nav>

      <div className={styles.projectsSection}>
        <div className={styles.projectsHeader}>
          <span className={styles.sectionLabel}>Projects</span>
          <button className={styles.addProjectBtn} onClick={() => setShowCreate(true)} title="New project">+</button>
        </div>
        <div className={styles.projectList}>
          {loading ? (
            <div className={styles.loadingProjects}><Spinner size={16} /></div>
          ) : (
            projects.map(p => (
              <NavLink
                key={p.id}
                to={`/project/${p.id}`}
                className={({ isActive }) => `${styles.projectLink} ${isActive ? styles.projectActive : ''}`}
              >
                <span className={styles.projectDot} style={{ background: p.color || '#6366f1' }} />
                <span className={styles.projectName}>{p.name}</span>
              </NavLink>
            ))
          )}
          {!loading && projects.length === 0 && (
            <p className={styles.noProjects}>No projects yet</p>
          )}
        </div>
        <button className={styles.newProjectBtn} onClick={() => setShowCreate(true)}>
          + New project
        </button>
      </div>

      <div className={styles.userSection}>
        <div className={styles.userInfo}>
          <Avatar name={user?.email} size={30} />
          <div className={styles.userDetails}>
            <span className={styles.userName}>{user?.email}</span>
          </div>
        </div>
        <button className={styles.signOutBtn} onClick={handleSignOut} title="Sign out">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </div>

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onCreate={createProject}
        />
      )}
    </aside>
  )
}
