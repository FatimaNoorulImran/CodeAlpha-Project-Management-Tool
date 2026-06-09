import { useState } from 'react'
import { BoardColumn } from './BoardColumn'
import { TaskModal } from '../modals/TaskModal'
import { CreateTaskModal } from '../modals/CreateTaskModal'
import { useProject } from '../../contexts/ProjectContext'
import styles from './KanbanBoard.module.css'

const COLUMNS = [
  { status: 'todo', label: 'To Do' },
  { status: 'inprogress', label: 'In Progress' },
  { status: 'done', label: 'Done' },
  { status: 'blocked', label: 'Blocked' },
]

export function KanbanBoard({ projectId }) {
  const { tasks, members } = useProject()
  const [selectedTask, setSelectedTask] = useState(null)
  const [addingToStatus, setAddingToStatus] = useState(null)

  return (
    <div className={styles.board}>
      {COLUMNS.map(col => (
        <BoardColumn
          key={col.status}
          status={col.status}
          label={col.label}
          tasks={tasks.filter(t => t.status === col.status)}
          members={members}
          onTaskClick={setSelectedTask}
          onAddTask={() => setAddingToStatus(col.status)}
        />
      ))}

      {selectedTask && (
        <TaskModal task={selectedTask} onClose={() => setSelectedTask(null)} />
      )}

      {addingToStatus && (
        <CreateTaskModal
          projectId={projectId}
          defaultStatus={addingToStatus}
          onClose={() => setAddingToStatus(null)}
        />
      )}
    </div>
  )
}
