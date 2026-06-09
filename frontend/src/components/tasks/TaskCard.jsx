import { Badge, Avatar } from '../ui'
import styles from './TaskCard.module.css'

const STATUS_LABELS = { todo: 'To Do', inprogress: 'In Progress', done: 'Done', blocked: 'Blocked' }

export function TaskCard({ task, members, onClick }) {
  const assignee = members.find(m => m.user_id === task.assignee_id)
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'done'
  
  return (
    <div className={styles.card} onClick={onClick} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && onClick()}>
      <p className={styles.title}>{task.title}</p>
      {task.description && <p className={styles.desc}>{task.description}</p>}
      <div className={styles.footer}>
        <Badge label={task.priority} type={task.priority} />
        <div className={styles.right}>
          {task.due_date && (
            <span className={`${styles.due} ${isOverdue ? styles.overdue : ''}`}>
              {new Date(task.due_date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
            </span>
          )}
          {assignee && (
            <Avatar
              name={assignee.profiles?.full_name || assignee.profiles?.email}
              src={assignee.profiles?.avatar_url}
              size={22}
            />
          )}
        </div>
      </div>
    </div>
  )
}
