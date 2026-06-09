import { useState } from 'react'
import { TaskCard } from '../tasks/TaskCard'
import { Button } from '../ui'
import styles from './BoardColumn.module.css'

const COLUMN_COLORS = { todo: '#6366f1', inprogress: '#f59e0b', done: '#10b981', blocked: '#ef4444' }

export function BoardColumn({ status, label, tasks, members, onTaskClick, onAddTask }) {
  const color = COLUMN_COLORS[status]
  const count = tasks.length
  return (
    <div className={styles.column}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.dot} style={{ background: color }} />
          <span className={styles.label}>{label}</span>
          <span className={styles.count}>{count}</span>
        </div>
        <button className={styles.addBtn} onClick={onAddTask} title={`Add task to ${label}`}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
      <div className={styles.cards}>
        {tasks.map(task => (
          <TaskCard key={task.id} task={task} members={members} onClick={() => onTaskClick(task)} />
        ))}
        {tasks.length === 0 && (
          <div className={styles.empty}>
            <p>No tasks</p>
            <button className={styles.emptyAdd} onClick={onAddTask}>+ Add task</button>
          </div>
        )}
      </div>
    </div>
  )
}
