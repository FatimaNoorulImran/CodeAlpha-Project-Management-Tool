const { supabaseAdmin } = require('../config/supabase');

async function getProjects(req, res) {
  try {
    // 1. Fetch projects where the user is either the owner or a member
    const { data, error } = await supabaseAdmin
      .from('projects')
      .select(`
        *,
        project_members!inner(user_id)
      `)
      .or(`owner_id.eq.${req.user.id},user_id.eq.${req.user.id}`, { foreignTable: 'project_members' })
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Deduplicate projects just in case
    const seen = new Set();
    const projects = (data || []).filter(p => {
      if (seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    });

    // FIX: Send the raw array directly so frontend hooks can read .length and .map()
    res.json(projects);
  } catch (err) {
    console.error("❌ Error in getProjects:", err.message);
    res.status(500).json({ error: err.message });
  }
}

async function getProject(req, res) {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('projects')
      .select(`
        *,
        project_members(id, user_id, role, profiles(id, email, full_name, avatar_url))
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Project not found' });

    // Validate access boundaries
    const isMember = data.owner_id === req.user.id ||
      data.project_members.some(m => m.user_id === req.user.id);
    if (!isMember) return res.status(403).json({ error: 'Access denied' });

    // FIX: Return the singular project object cleanly
    res.json(data);
  } catch (err) {
    console.error("❌ Error in getProject:", err.message);
    res.status(500).json({ error: err.message });
  }
}

async function createProject(req, res) {
  try {
    const { name, description, color } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Project name is required' });

    const { data, error } = await supabaseAdmin
      .from('projects')
      .insert({ 
        name: name.trim(), 
        description, 
        color: color || '#6366f1', 
        owner_id: req.user.id 
      })
      .select()
      .single();

    if (error) throw error;
    
    // FIX: Send raw object directly
    res.status(201).json(data);
  } catch (err) {
    console.error("❌ Error in createProject:", err.message);
    res.status(500).json({ error: err.message });
  }
}

async function updateProject(req, res) {
  try {
    const { id } = req.params;
    const { name, description, color } = req.body;

    const { data: project } = await supabaseAdmin.from('projects').select('owner_id').eq('id', id).single();
    if (!project || project.owner_id !== req.user.id) {
      return res.status(403).json({ error: 'Only the owner can update this project' });
    }

    const { data, error } = await supabaseAdmin
      .from('projects')
      .update({ name, description, color })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    
    // FIX: Send raw updated object
    res.json(data);
  } catch (err) {
    console.error("❌ Error in updateProject:", err.message);
    res.status(500).json({ error: err.message });
  }
}

async function deleteProject(req, res) {
  try {
    const { id } = req.params;

    const { data: project } = await supabaseAdmin.from('projects').select('owner_id').eq('id', id).single();
    if (!project || project.owner_id !== req.user.id) {
      return res.status(403).json({ error: 'Only the owner can delete this project' });
    }

    const { error } = await supabaseAdmin.from('projects').delete().eq('id', id);
    if (error) throw error;
    
    res.json({ message: 'Project deleted' });
  } catch (err) {
    console.error("❌ Error in deleteProject:", err.message);
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getProjects, getProject, createProject, updateProject, deleteProject };