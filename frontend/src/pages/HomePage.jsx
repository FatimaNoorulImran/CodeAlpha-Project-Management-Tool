import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useProjects } from '../hooks/useProjects'
import { Button, EmptyState, Spinner } from '../components/ui'
import { CreateProjectModal } from '../components/modals/CreateProjectModal'
import styles from './HomePage.module.css'

export default function HomePage() {
  const { user } = useAuth()
  const { projects, loading, createProject } = useProjects()
  const navigate = useNavigate()
  const [showCreate, setShowCreate] = useState(false)

  const firstName = user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'there'

  if (loading) {
    return <div className={styles.center}><Spinner size={28} /></div>
  }

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div>
          <h1 className={styles.heading}>Good day, {firstName} 👋</h1>
          <p className={styles.subheading}>Here's an overview of all your projects.</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>+ New project</Button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon="📋"
          title="No projects yet"
          description="Create your first project to start managing tasks with your team."
          action={<Button onClick={() => setShowCreate(true)}>Create your first project</Button>}
        />
      ) : (
        <div className={styles.grid}>
          {projects.map(p => (
            <ProjectCard key={p.id} project={p} onClick={() => navigate(`/project/${p.id}`)} />
          ))}
        </div>
      )}

      {showCreate && (
        <CreateProjectModal
          onClose={() => setShowCreate(false)}
          onCreate={createProject}
        />
      )}
    </div>
  )
}

function ProjectCard({ project, onClick }) {
  return (
    <div className={styles.card} onClick={onClick} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && onClick()}>
      <div className={styles.cardColor} style={{ background: project.color || '#6366f1' }} />
      <div className={styles.cardBody}>
        <div className={styles.cardIcon} style={{ background: (project.color || '#6366f1') + '20' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={project.color || '#6366f1'} strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" />
          </svg>
        </div>
        <h3 className={styles.cardName}>{project.name}</h3>
        {project.description && <p className={styles.cardDesc}>{project.description}</p>}
        <p className={styles.cardDate}>Created {new Date(project.created_at).toLocaleDateString()}</p>
      </div>
    </div>
  )
}
