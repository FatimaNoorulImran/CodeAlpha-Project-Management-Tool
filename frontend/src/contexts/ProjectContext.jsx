import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { api } from '../lib/api'
import { useAuth } from './AuthContext'

const ProjectContext = createContext(null)

export function ProjectProvider({ projectId, children }) {
  const { token } = useAuth()
  const [project, setProject] = useState(null)
  const [tasks, setTasks] = useState([])
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadProject = useCallback(async () => {
    if (!projectId || !token) return
    try {
      setLoading(true)
      const [pRes, tRes, mRes] = await Promise.all([
        api.projects.get(projectId, token),
        api.tasks.list(projectId, token),
        api.members.list(projectId, token),
      ])
      setProject(pRes.data)
      setTasks(tRes.data || [])
      setMembers(mRes.data || [])
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [projectId, token])

  useEffect(() => { loadProject() }, [loadProject])

  // Realtime subscription for tasks
  useEffect(() => {
    if (!projectId) return

    const channel = supabase
      .channel(`project-${projectId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks', filter: `project_id=eq.${projectId}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setTasks(prev => [...prev, payload.new])
          } else if (payload.eventType === 'UPDATE') {
            setTasks(prev => prev.map(t => t.id === payload.new.id ? { ...t, ...payload.new } : t))
          } else if (payload.eventType === 'DELETE') {
            setTasks(prev => prev.filter(t => t.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [projectId])

  function updateTaskLocally(taskId, updates) {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t))
  }

  function addTaskLocally(task) {
    setTasks(prev => [...prev, task])
  }

  function removeTaskLocally(taskId) {
    setTasks(prev => prev.filter(t => t.id !== taskId))
  }

  return (
    <ProjectContext.Provider value={{
      project, tasks, members, loading, error,
      reload: loadProject,
      updateTaskLocally, addTaskLocally, removeTaskLocally,
      setMembers,
    }}>
      {children}
    </ProjectContext.Provider>
  )
}

export function useProject() {
  const ctx = useContext(ProjectContext)
  if (!ctx) throw new Error('useProject must be used within ProjectProvider')
  return ctx
}