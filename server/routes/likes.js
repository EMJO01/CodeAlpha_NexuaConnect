const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/auth');

// POST /api/likes/:postId - like a post
router.post('/:postId', authMiddleware, async (req, res) => {
  try {
    // Composite primary key (post_id, user_id) means the database itself
    // rejects a duplicate like - we don't need to check manually.
    await db.query(
      'INSERT INTO likes (post_id, user_id) VALUES ($1, $2)',
      [req.params.postId, req.user.id]
    );
    res.status(201).json({ message: 'Post liked.' });
  } catch (err) {
    // error code 23505 = unique constraint violation (already liked)
    if (err.code === '23505') {
      return res.status(409).json({ error: 'You already liked this post.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to like post.' });
  }
});

// DELETE /api/likes/:postId - unlike a post
router.delete('/:postId', authMiddleware, async (req, res) => {
  try {
    await db.query(
      'DELETE FROM likes WHERE post_id = $1 AND user_id = $2',
      [req.params.postId, req.user.id]
    );
    res.json({ message: 'Post unliked.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to unlike post.' });
  }
});

module.exports = router;