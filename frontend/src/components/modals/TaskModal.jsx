import { useState, useEffect } from 'react'
import { Modal } from './Modal'
import { Input, Textarea, Select, Button, Badge, Avatar, Spinner } from '../ui'
import { api } from '../../lib/api'
import { useAuth } from '../../contexts/AuthContext'
import { useProject } from '../../contexts/ProjectContext'
import styles from './TaskModal.module.css'

const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'inprogress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
  { value: 'blocked', label: 'Blocked' },
]
export function TaskModal({ task, onClose }) {
  const { token, user } = useAuth()
  const { members, updateTaskLocally, removeTaskLocally } = useProject()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    title: task.title,
    description: task.description || '',
    status: task.status,
    priority: task.priority,
    assignee_id: task.assignee_id || '',
    due_date: task.due_date || '',
  })
  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState('')
  const [loadingComments, setLoadingComments] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadComments() }, [task.id])

  async function loadComments() {
    setLoadingComments(true)
    try {
      const { data } = await api.comments.list(task.id, token)
      setComments(data || [])
    } catch {}
    setLoadingComments(false)
  }

  async function saveTask() {
    setSaving(true)
    try {
      const { data } = await api.tasks.update(task.id, form, token)
      updateTaskLocally(task.id, data)
      setEditing(false)
    } catch (err) { alert(err.message) }
    setSaving(false)
  }

  async function deleteTask() {
    if (!confirm('Delete this task? This cannot be undone.')) return
    await api.tasks.delete(task.id, token)
    removeTaskLocally(task.id)
    onClose()
  }

  async function submitComment() {
    if (!commentText.trim()) return
    setSubmitting(true)
    try {
      const { data } = await api.comments.create(task.id, { content: commentText }, token)
      setComments(prev => [...prev, data])
      setCommentText('')
    } catch (err) { alert(err.message) }
    setSubmitting(false)
  }

  async function deleteComment(id) {
    await api.comments.delete(id, token)
    setComments(prev => prev.filter(c => c.id !== id))
  }

  const assignee = members.find(m => m.profiles?.id === task.assignee_id || m.user_id === task.assignee_id)

  return (
    <Modal title="" onClose={onClose} width={640}>
      <div className={styles.taskHeader}>
        <div className={styles.badges}>
          <Badge label={STATUS_OPTIONS.find(s => s.value === task.status)?.label || task.status} type={task.status} />
          <Badge label={task.priority} type={task.priority} />
        </div>
        <div className={styles.taskActions}>
          {!editing && <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>Edit</Button>}
          <Button variant="danger" size="sm" onClick={deleteTask}>Delete</Button>
        </div>
      </div>

      {editing ? (
        <div className={styles.editForm}>
          <Input label="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <Textarea label="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
          <div className={styles.row}>
            <Select label="Status" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
              {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
            <Select label="Priority" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </div>
          <div className={styles.row}>
            <Select label="Assignee" value={form.assignee_id} onChange={e => setForm({ ...form, assignee_id: e.target.value })}>
              <option value="">Unassigned</option>
              {members.map(m => (
                <option key={m.user_id} value={m.user_id}>
                  {m.profiles?.full_name || m.profiles?.email || m.user_id}
                </option>
              ))}
            </Select>
            <Input label="Due date" type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} />
          </div>
          <div className={styles.editActions}>
            <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
            <Button onClick={saveTask} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
          </div>
        </div>
      ) : (
        <div className={styles.taskDetail}>
          <h2 className={styles.taskTitle}>{task.title}</h2>
          {task.description && <p className={styles.taskDesc}>{task.description}</p>}
          <div className={styles.meta}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Assignee</span>
              {assignee ? (
                <div className={styles.metaValue}>
                  <Avatar name={assignee.profiles?.full_name || assignee.profiles?.email} size={20} />
                  <span>{assignee.profiles?.full_name || assignee.profiles?.email}</span>
                </div>
              ) : (
                <span className={styles.metaValue}>Unassigned</span>
              )}
            </div>
            {task.due_date && (
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Due date</span>
                <span className={styles.metaValue}>{new Date(task.due_date).toLocaleDateString()}</span>
              </div>
            )}
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Created</span>
              <span className={styles.metaValue}>{new Date(task.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      )}

      <div className={styles.comments}>
        <h3 className={styles.commentsTitle}>Comments ({comments.length})</h3>
        {loadingComments ? (
          <div className={styles.commentsLoading}><Spinner /></div>
        ) : (
          <div className={styles.commentList}>
            {comments.map(c => (
              <div key={c.id} className={styles.comment}>
                <Avatar name={c.author?.full_name || c.author?.email || '?'} size={30} src={c.author?.avatar_url} />
                <div className={styles.commentBody}>
                  <div className={styles.commentMeta}>
                    <span className={styles.commentAuthor}>{c.author?.full_name || c.author?.email || 'User'}</span>
                    <span className={styles.commentTime}>{new Date(c.created_at).toLocaleString()}</span>
                    {c.user_id === user?.id && (
                      <button className={styles.deleteComment} onClick={() => deleteComment(c.id)}>Delete</button>
                    )}
                  </div>
                  <p className={styles.commentText}>{c.content}</p>
                </div>
              </div>
            ))}
            {comments.length === 0 && <p className={styles.noComments}>No comments yet. Be the first to comment!</p>}
          </div>
        )}
        <div className={styles.commentInput}>
          <Avatar name={user?.email} size={30} />
          <div className={styles.commentInputWrap}>
            <Textarea
              placeholder="Write a comment…"
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              style={{ minHeight: 60, marginBottom: 0 }}
            />
            <div className={styles.commentSubmit}>
              <Button onClick={submitComment} disabled={submitting || !commentText.trim()} size="sm">
                {submitting ? 'Posting…' : 'Post comment'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  )
}
