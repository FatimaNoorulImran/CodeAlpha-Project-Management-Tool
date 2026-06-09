const { supabaseAdmin } = require('../config/supabase');

async function isMember(projectId, userId) {
  const { data } = await supabaseAdmin
    .from('project_members')
    .select('id')
    .eq('project_id', projectId)
    .eq('user_id', userId)
    .single();
  return !!data;
}

async function getTasks(req, res) {
  try {
    const { projectId } = req.params;

    if (!(await isMember(projectId, req.user.id))) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { data, error } = await supabaseAdmin
      .from('tasks')
      .select('*, assignee:profiles!tasks_assignee_id_fkey(id, email, full_name, avatar_url), creator:profiles!tasks_created_by_fkey(id, email, full_name)')
      .eq('project_id', projectId)
      .order('position', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) throw error;
    res.json({ data: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function getTask(req, res) {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('tasks')
      .select('*, assignee:profiles!tasks_assignee_id_fkey(id, email, full_name, avatar_url), creator:profiles!tasks_created_by_fkey(id, email, full_name)')
      .eq('id', id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Task not found' });
    if (!(await isMember(data.project_id, req.user.id))) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function createTask(req, res) {
  try {
    const { projectId } = req.params;
    const { title, description, status, priority, assignee_id, due_date } = req.body;

    if (!title?.trim()) return res.status(400).json({ error: 'Task title is required' });
    if (!(await isMember(projectId, req.user.id))) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { data, error } = await supabaseAdmin
      .from('tasks')
      .insert({
        project_id: projectId,
        title: title.trim(),
        description,
        status: status || 'todo',
        priority: priority || 'medium',
        assignee_id: assignee_id || null,
        due_date: due_date || null,
        created_by: req.user.id,
      })
      .select('*, assignee:profiles!tasks_assignee_id_fkey(id, email, full_name, avatar_url)')
      .single();

    if (error) throw error;
    res.status(201).json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function updateTask(req, res) {
  try {
    const { id } = req.params;
    const updates = req.body;

    const { data: task } = await supabaseAdmin.from('tasks').select('project_id').eq('id', id).single();
    if (!task || !(await isMember(task.project_id, req.user.id))) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Whitelist updatable fields
    const allowed = ['title', 'description', 'status', 'priority', 'assignee_id', 'due_date', 'position'];
    const filtered = Object.fromEntries(Object.entries(updates).filter(([k]) => allowed.includes(k)));

    const { data, error } = await supabaseAdmin
      .from('tasks')
      .update(filtered)
      .eq('id', id)
      .select('*, assignee:profiles!tasks_assignee_id_fkey(id, email, full_name, avatar_url)')
      .single();

    if (error) throw error;
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deleteTask(req, res) {
  try {
    const { id } = req.params;
    const { data: task } = await supabaseAdmin.from('tasks').select('project_id, created_by').eq('id', id).single();

    if (!task) return res.status(404).json({ error: 'Task not found' });

    const { data: project } = await supabaseAdmin.from('projects').select('owner_id').eq('id', task.project_id).single();
    const isOwner = project?.owner_id === req.user.id;
    const isCreator = task.created_by === req.user.id;

    if (!isOwner && !isCreator) return res.status(403).json({ error: 'Only the task creator or project owner can delete this task' });

    const { error } = await supabaseAdmin.from('tasks').delete().eq('id', id);
    if (error) throw error;
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };
