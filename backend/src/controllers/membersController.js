const { supabaseAdmin } = require('../config/supabase');

async function getMembers(req, res) {
  try {
    const { projectId } = req.params;

    const { data, error } = await supabaseAdmin
      .from('project_members')
      .select('*, profiles(id, email, full_name, avatar_url)')
      .eq('project_id', projectId);

    if (error) throw error;
    res.json({ data: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function addMember(req, res) {
  try {
    const { projectId } = req.params;
    const { email, role } = req.body;

    if (!email) return res.status(400).json({ error: 'Email is required' });

    // Check requester is owner/admin
    const { data: requester } = await supabaseAdmin
      .from('project_members')
      .select('role')
      .eq('project_id', projectId)
      .eq('user_id', req.user.id)
      .single();

    if (!requester || !['owner', 'admin'].includes(requester.role)) {
      return res.status(403).json({ error: 'Only project owners/admins can add members' });
    }

    // Find user by email in profiles
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('id')
      .eq('email', email.toLowerCase())
      .single();

    if (!profile) return res.status(404).json({ error: 'No user found with that email address' });

    // Check not already a member
    const { data: existing } = await supabaseAdmin
      .from('project_members')
      .select('id')
      .eq('project_id', projectId)
      .eq('user_id', profile.id)
      .single();

    if (existing) return res.status(409).json({ error: 'User is already a member of this project' });

    const { data, error } = await supabaseAdmin
      .from('project_members')
      .insert({ project_id: projectId, user_id: profile.id, role: role || 'member' })
      .select('*, profiles(id, email, full_name, avatar_url)')
      .single();

    if (error) throw error;
    res.status(201).json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function updateMemberRole(req, res) {
  try {
    const { projectId, memberId } = req.params;
    const { role } = req.body;

    const { data: project } = await supabaseAdmin.from('projects').select('owner_id').eq('id', projectId).single();
    if (!project || project.owner_id !== req.user.id) {
      return res.status(403).json({ error: 'Only the project owner can change roles' });
    }

    const { data, error } = await supabaseAdmin
      .from('project_members')
      .update({ role })
      .eq('id', memberId)
      .eq('project_id', projectId)
      .select()
      .single();

    if (error) throw error;
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function removeMember(req, res) {
  try {
    const { projectId, memberId } = req.params;

    const { data: project } = await supabaseAdmin.from('projects').select('owner_id').eq('id', projectId).single();
    const { data: member } = await supabaseAdmin.from('project_members').select('user_id, role').eq('id', memberId).single();

    if (!project || !member) return res.status(404).json({ error: 'Not found' });

    const isOwner = project.owner_id === req.user.id;
    const isSelf = member.user_id === req.user.id;
    if (!isOwner && !isSelf) return res.status(403).json({ error: 'Cannot remove this member' });
    if (member.role === 'owner') return res.status(400).json({ error: 'Cannot remove the project owner' });

    const { error } = await supabaseAdmin.from('project_members').delete().eq('id', memberId);
    if (error) throw error;
    res.json({ message: 'Member removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getMembers, addMember, updateMemberRole, removeMember };
