import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../hooks/useNotifications'
import { Button, Spinner, EmptyState } from '../components/ui'
import styles from './NotificationsPage.module.css'

const ICONS = {
  task_assigned: '📋',
  task_comment: '💬',
  default: '🔔',
}

export default function NotificationsPage() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.heading}>Notifications</h1>
          {unreadCount > 0 && <p className={styles.sub}>{unreadCount} unread</p>}
        </div>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={markAllRead}>Mark all as read</Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon="🔔" title="No notifications" description="You're all caught up! Notifications will appear here when tasks are assigned or commented on." />
      ) : (
        <div className={styles.list}>
          {notifications.map(n => (
            <div
              key={n.id}
              className={`${styles.item} ${!n.is_read ? styles.unread : ''}`}
              onClick={() => !n.is_read && markRead(n.id)}
            >
              <span className={styles.icon}>{ICONS[n.type] || ICONS.default}</span>
              <div className={styles.content}>
                <p className={styles.title}>{n.title}</p>
                {n.body && <p className={styles.body}>{n.body}</p>}
                <p className={styles.time}>{new Date(n.created_at).toLocaleString()}</p>
              </div>
              {!n.is_read && <span className={styles.dot} />}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
