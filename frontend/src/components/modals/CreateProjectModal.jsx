import { useState } from 'react'
import { Modal } from './Modal'
import { Input, Textarea, Button } from '../ui'
import styles from './CreateProjectModal.module.css'

const COLORS = ['#6366f1','#8b5cf6','#ec4899','#ef4444','#f59e0b','#10b981','#06b6d4','#3b82f6']
export function CreateProjectModal({ onClose, onCreate }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit() {
    if (!name.trim()) { setError('Project name is required'); return }
    setLoading(true)
    try {
      await onCreate({ name: name.trim(), description, color })
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Create new project" onClose={onClose}>
      <Input
        label="Project name"
        placeholder="e.g. Q3 Marketing Campaign"
        value={name}
        onChange={e => { setName(e.target.value); setError('') }}
        autoFocus
      />
      <Textarea
        label="Description (optional)"
        placeholder="What is this project about?"
        value={description}
        onChange={e => setDescription(e.target.value)}
      />
      <div className={styles.colorField}>
        <label className={styles.colorLabel}>Color</label>
        <div className={styles.colorRow}>
          {COLORS.map(c => (
            <button
              key={c}
              className={`${styles.colorSwatch} ${color === c ? styles.colorSelected : ''}`}
              style={{ background: c }}
              onClick={() => setColor(c)}
              aria-label={c}
            />
          ))}
        </div>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} disabled={loading}>
          {loading ? 'Creating…' : 'Create project'}
        </Button>
      </div>
    </Modal>
  )
}
