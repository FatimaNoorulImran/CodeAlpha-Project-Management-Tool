import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ProjectProvider, useProject } from '../contexts/ProjectContext'
import { KanbanBoard } from '../components/board/KanbanBoard'
import { InviteMemberModal } from '../components/modals/InviteMemberModal'
import { CreateTaskModal } from '../components/modals/CreateTaskModal'
import { TaskModal } from '../components/modals/TaskModal'
import { Badge, Avatar, Button, Spinner, EmptyState } from '../components/ui'
import { api } from '../lib/api'
import { useAuth } from '../contexts/AuthContext'
import styles from './ProjectPage.module.css'

const STATUS_LABELS = { todo: 'To Do', inprogress: 'In Progress', done: 'Done', blocked: 'Blocked' }

export default function ProjectPage() {
  const { id } = useParams()
  return (
    <ProjectProvider projectId={id}>
      <ProjectContent projectId={id} />
    </ProjectProvider>
  )
}

function ProjectContent({ projectId }) {
  const { project, tasks, members, loading, error, reload, setMembers } = useProject()
  const { token } = useAuth()
  const navigate = useNavigate()
  const [view, setView] = useState('board')
  const [showInvite, setShowInvite] = useState(false)
  const [showCreateTask, setShowCreateTask] = useState(false)
  const [selectedTask, setSelectedTask] = useState(null)

  if (loading) return <div className={styles.center}><Spinner size={28} /></div>
  if (error) return <div className={styles.center}><p className={styles.error}>Error: {error}</p></div>
  if (!project) return null

  const stats = {
    total: tasks.length,
    todo: tasks.filter(t => t.status === 'todo').length,
    inprogress: tasks.filter(t => t.status === 'inprogress').length,
    done: tasks.filter(t => t.status === 'done').length,
    blocked: tasks.filter(t => t.status === 'blocked').length,
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <button className={styles.backBtn} onClick={() => navigate('/')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
          </button>
          <div className={styles.projectDot} style={{ background: project.color || '#6366f1' }} />
          <div>
            <h1 className={styles.projectName}>{project.name}</h1>
            {project.description && <p className={styles.projectDesc}>{project.description}</p>}
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.memberAvatars}>
            {members.slice(0, 4).map(m => (
              <Avatar
                key={m.id || m.user_id}
                name={m.profiles?.full_name || m.profiles?.email}
                src={m.profiles?.avatar_url}
                size={28}
                style={{ marginLeft: -8, border: '2px solid var(--surface)' }}
              />
            ))}
            {members.length > 4 && <span className={styles.moreMembers}>+{members.length - 4}</span>}
          </div>
          <Button variant="ghost" size="sm" onClick={() => setShowInvite(true)}>+ Invite</Button>
          <Button size="sm" onClick={() => setShowCreateTask(true)}>+ Add task</Button>
        </div>
      </div>

      {/* Stats */}
      <div className={styles.stats}>
        {[
          ['Total', stats.total, 'var(--text-muted)'],
          ['To Do', stats.todo, 'var(--todo)'],
          ['In Progress', stats.inprogress, 'var(--inprogress)'],
          ['Done', stats.done, 'var(--done)'],
          ['Blocked', stats.blocked, 'var(--blocked)'],
        ].map(([label, val, color]) => (
          <div key={label} className={styles.stat}>
            <span className={styles.statVal} style={{ color }}>{val}</span>
            <span className={styles.statLabel}>{label}</span>
          </div>
        ))}
      </div>

      {/* View tabs */}
      <div className={styles.tabs}>
        {['board', 'list', 'members'].map(v => (
          <button
            key={v}
            className={`${styles.tab} ${view === v ? styles.tabActive : ''}`}
            onClick={() => setView(v)}
          >
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>

      {/* Views */}
      {view === 'board' && <KanbanBoard projectId={projectId} />}
      {view === 'list' && <ListView tasks={tasks} members={members} onTaskClick={setSelectedTask} />}
      {view === 'members' && <MembersView members={members} projectId={projectId} token={token} setMembers={setMembers} project={project} />}

      {showInvite && (
        <InviteMemberModal
          projectId={projectId}
          onClose={() => setShowInvite(false)}
          onInvited={(m) => setMembers(prev => [...prev, m])}
        />
      )}
      {showCreateTask && <CreateTaskModal projectId={projectId} onClose={() => setShowCreateTask(false)} />}
      {selectedTask && <TaskModal task={selectedTask} onClose={() => setSelectedTask(null)} />}
    </div>
  )
}

function ListView({ tasks, members, onTaskClick }) {
  if (tasks.length === 0) return <EmptyState icon="📝" title="No tasks yet" description="Switch to board view and click + to add your first task." />
  return (
    <div className={styles.listWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            {['Title', 'Status', 'Priority', 'Assignee', 'Due date', 'Created'].map(h => (
              <th key={h} className={styles.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tasks.map(task => {
            const assignee = members.find(m => m.user_id === task.assignee_id)
            return (
              <tr key={task.id} className={styles.tr} onClick={() => onTaskClick(task)}>
                <td className={styles.td}><span className={styles.taskTitle}>{task.title}</span></td>
                <td className={styles.td}><Badge label={STATUS_LABELS[task.status]} type={task.status} /></td>
                <td className={styles.td}><Badge label={task.priority} type={task.priority} /></td>
                <td className={styles.td}>
                  {assignee ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Avatar name={assignee.profiles?.full_name || assignee.profiles?.email} size={20} />
                      <span style={{ fontSize: 13 }}>{assignee.profiles?.full_name || assignee.profiles?.email}</span>
                    </div>
                  ) : <span style={{ color: 'var(--text-light)', fontSize: 13 }}>—</span>}
                </td>
                <td className={styles.td} style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  {task.due_date ? new Date(task.due_date).toLocaleDateString() : '—'}
                </td>
                <td className={styles.td} style={{ fontSize: 13, color: 'var(--text-light)' }}>
                  {new Date(task.created_at).toLocaleDateString()}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function MembersView({ members, projectId, token, setMembers, project }) {
  const { user } = useAuth()
  const isOwner = project?.owner_id === user?.id

  async function removeMember(memberId) {
    if (!confirm('Remove this member from the project?')) return
    await api.members.remove(projectId, memberId, token)
    setMembers(prev => prev.filter(m => m.id !== memberId))
  }

  return (
    <div className={styles.membersWrap}>
      {members.map(m => (
        <div key={m.id || m.user_id} className={styles.memberRow}>
          <Avatar name={m.profiles?.full_name || m.profiles?.email} src={m.profiles?.avatar_url} size={36} />
          <div className={styles.memberInfo}>
            <span className={styles.memberName}>{m.profiles?.full_name || m.profiles?.email || 'User'}</span>
            <span className={styles.memberEmail}>{m.profiles?.email}</span>
          </div>
          <Badge label={m.role} type={m.role} />
          {isOwner && m.role !== 'owner' && (
            <Button variant="ghost" size="sm" onClick={() => removeMember(m.id)}>Remove</Button>
          )}
        </div>
      ))}
      {members.length === 0 && <EmptyState icon="👥" title="No members yet" description="Invite your teammates to collaborate." />}
    </div>
  )
}
