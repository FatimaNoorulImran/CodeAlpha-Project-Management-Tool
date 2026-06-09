const { supabaseAdmin } = require('../config/supabase');

async function getComments(req, res) {
  try {
    const { taskId } = req.params;

    const { data, error } = await supabaseAdmin
      .from('comments')
      .select('*, author:profiles!comments_user_id_fkey(id, email, full_name, avatar_url)')
      .eq('task_id', taskId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    res.json({ data: data || [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function createComment(req, res) {
  try {
    const { taskId } = req.params;
    const { content } = req.body;

    if (!content?.trim()) return res.status(400).json({ error: 'Comment content is required' });

    const { data, error } = await supabaseAdmin
      .from('comments')
      .insert({ task_id: taskId, user_id: req.user.id, content: content.trim() })
      .select('*, author:profiles!comments_user_id_fkey(id, email, full_name, avatar_url)')
      .single();

    if (error) throw error;
    res.status(201).json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function updateComment(req, res) {
  try {
    const { id } = req.params;
    const { content } = req.body;

    const { data: comment } = await supabaseAdmin.from('comments').select('user_id').eq('id', id).single();
    if (!comment || comment.user_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only edit your own comments' });
    }

    const { data, error } = await supabaseAdmin
      .from('comments')
      .update({ content: content.trim() })
      .eq('id', id)
      .select('*, author:profiles!comments_user_id_fkey(id, email, full_name, avatar_url)')
      .single();

    if (error) throw error;
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deleteComment(req, res) {
  try {
    const { id } = req.params;

    const { data: comment } = await supabaseAdmin.from('comments').select('user_id').eq('id', id).single();
    if (!comment || comment.user_id !== req.user.id) {
      return res.status(403).json({ error: 'You can only delete your own comments' });
    }

    const { error } = await supabaseAdmin.from('comments').delete().eq('id', id);
    if (error) throw error;
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getComments, createComment, updateComment, deleteComment };
