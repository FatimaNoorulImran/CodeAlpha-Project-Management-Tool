import { useState } from 'react'
import { Modal } from './Modal'
import { Input, Textarea, Select, Button } from '../ui'
import { api } from '../../lib/api'
import { useAuth } from '../../contexts/AuthContext'
import { useProject } from '../../contexts/ProjectContext'
import styles from './CreateTaskModal.module.css'

export function CreateTaskModal({ projectId, defaultStatus = 'todo', onClose }) {
  const { token } = useAuth()
  const { members, addTaskLocally } = useProject()
  const [form, setForm] = useState({
    title: '', description: '', status: defaultStatus,
    priority: 'medium', assignee_id: '', due_date: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function set(field, value) { setForm(f => ({ ...f, [field]: value })); setError('') }

  async function handleSubmit() {
    if (!form.title.trim()) { setError('Task title is required'); return }
    setLoading(true)
    try {
      const payload = { ...form, assignee_id: form.assignee_id || null, due_date: form.due_date || null }
      const { data } = await api.tasks.create(projectId, payload, token)
      addTaskLocally(data)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Create new task" onClose={onClose}>
      <Input label="Task title" placeholder="What needs to be done?" value={form.title} onChange={e => set('title', e.target.value)} autoFocus />
      <Textarea label="Description (optional)" placeholder="Add more details…" value={form.description} onChange={e => set('description', e.target.value)} />
      <div className={styles.row}>
        <Select label="Status" value={form.status} onChange={e => set('status', e.target.value)}>
          <option value="todo">To Do</option>
          <option value="inprogress">In Progress</option>
          <option value="done">Done</option>
          <option value="blocked">Blocked</option>
        </Select>
        <Select label="Priority" value={form.priority} onChange={e => set('priority', e.target.value)}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </Select>
      </div>
      <div className={styles.row}>
        <Select label="Assignee" value={form.assignee_id} onChange={e => set('assignee_id', e.target.value)}>
          <option value="">Unassigned</option>
          {members.map(m => (
            <option key={m.user_id} value={m.user_id}>
              {m.profiles?.full_name || m.profiles?.email || m.user_id}
            </option>
          ))}
        </Select>
        <Input label="Due date" type="date" value={form.due_date} onChange={e => set('due_date', e.target.value)} />
      </div>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} disabled={loading}>{loading ? 'Creating…' : 'Create task'}</Button>
      </div>
    </Modal>
  )
}
