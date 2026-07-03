const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/auth');

// GET /api/comments/:postId - all comments on a post
router.get('/:postId', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT c.*, u.name AS author_name, u.avatar_url AS author_avatar
       FROM comments c
       JOIN users u ON c.user_id = u.id
       WHERE c.post_id = $1
       ORDER BY c.created_at ASC`,
      [req.params.postId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch comments.' });
  }
});

// POST /api/comments/:postId - add a comment
router.post('/:postId', authMiddleware, async (req, res) => {
  const { content } = req.body;
  if (!content || content.trim() === '') {
    return res.status(400).json({ error: 'Comment cannot be empty.' });
  }
  try {
    const result = await db.query(
      `INSERT INTO comments (post_id, user_id, content) VALUES ($1, $2, $3)
       RETURNING *`,
      [req.params.postId, req.user.id, content]
    );
    // Join back to get the author's name for immediate display on the frontend
    const withAuthor = await db.query(
      `SELECT c.*, u.name AS author_name, u.avatar_url AS author_avatar
       FROM comments c JOIN users u ON c.user_id = u.id WHERE c.id = $1`,
      [result.rows[0].id]
    );
    res.status(201).json(withAuthor.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add comment.' });
  }
});

module.exports = router;