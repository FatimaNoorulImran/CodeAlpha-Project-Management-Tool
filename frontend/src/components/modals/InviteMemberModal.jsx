import { useState } from 'react'
import { Modal } from './Modal'
import { Input, Select, Button } from '../ui'
import { api } from '../../lib/api'
import { useAuth } from '../../contexts/AuthContext'
import styles from './InviteMemberModal.module.css'

export function InviteMemberModal({ projectId, onClose, onInvited }) {
  const { token } = useAuth()
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('member')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit() {
    if (!email.trim()) { setError('Email is required'); return }
    setLoading(true)
    try {
      const { data } = await api.members.add(projectId, { email: email.trim(), role }, token)
      onInvited(data)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Invite team member" onClose={onClose}>
      <p className={styles.hint}>The user must already have a Taskflow account.</p>
      <Input label="Email address" type="email" placeholder="teammate@example.com" value={email} onChange={e => { setEmail(e.target.value); setError('') }} autoFocus />
      <Select label="Role" value={role} onChange={e => setRole(e.target.value)}>
        <option value="member">Member — can view and manage tasks</option>
        <option value="admin">Admin — can also manage members</option>
      </Select>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} disabled={loading}>{loading ? 'Inviting…' : 'Send invite'}</Button>
      </div>
    </Modal>
  )
}
