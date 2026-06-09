const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000'

async function request(path, options = {}, token) {
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers })
  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.error || `Request failed: ${res.status}`)
  }

  return data
}

// ── Projects ────────────────────────────────────
export const api = {
  projects: {
    list: (token) => request('/api/projects', {}, token),
    get: (id, token) => request(`/api/projects/${id}`, {}, token),
    create: (body, token) => request('/api/projects', { method: 'POST', body: JSON.stringify(body) }, token),
    update: (id, body, token) => request(`/api/projects/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, token),
    delete: (id, token) => request(`/api/projects/${id}`, { method: 'DELETE' }, token),
  },

  tasks: {
    list: (projectId, token) => request(`/api/tasks?projectId=${projectId}`, {}, token),
    get: (id, token) => request(`/api/tasks/${id}`, {}, token),
    create: (projectId, body, token) => request(`/api/tasks?projectId=${projectId}`, { method: 'POST', body: JSON.stringify(body) }, token),
    update: (id, body, token) => request(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, token),
    delete: (id, token) => request(`/api/tasks/${id}`, { method: 'DELETE' }, token),
  },

  comments: {
    list: (taskId, token) => request(`/api/comments/task/${taskId}`, {}, token),
    create: (taskId, body, token) => request(`/api/comments/task/${taskId}`, { method: 'POST', body: JSON.stringify(body) }, token),
    update: (id, body, token) => request(`/api/comments/${id}`, { method: 'PATCH', body: JSON.stringify(body) }, token),
    delete: (id, token) => request(`/api/comments/${id}`, { method: 'DELETE' }, token),
  },

  members: {
    list: (projectId, token) => request(`/api/members/${projectId}`, {}, token),
    add: (projectId, body, token) => request(`/api/members/${projectId}`, { method: 'POST', body: JSON.stringify(body) }, token),
    updateRole: (projectId, memberId, body, token) => request(`/api/members/${projectId}/${memberId}`, { method: 'PATCH', body: JSON.stringify(body) }, token),
    remove: (projectId, memberId, token) => request(`/api/members/${projectId}/${memberId}`, { method: 'DELETE' }, token),
  },

  notifications: {
    list: (token) => request('/api/notifications', {}, token),
    markRead: (id, token) => request(`/api/notifications/${id}/read`, { method: 'PATCH' }, token),
    markAllRead: (token) => request('/api/notifications/read-all', { method: 'POST' }, token),
  },

  profiles: {
    me: (token) => request('/api/profiles/me', {}, token),
    update: (body, token) => request('/api/profiles/me', { method: 'PATCH', body: JSON.stringify(body) }, token),
  },
}