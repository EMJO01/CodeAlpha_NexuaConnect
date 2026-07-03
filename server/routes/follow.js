const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/auth');

// POST /api/follow/:userId - follow a user
router.post('/:userId', authMiddleware, async (req, res) => {
  const targetId = parseInt(req.params.userId);

  if (targetId === req.user.id) {
    return res.status(400).json({ error: 'You cannot follow yourself.' });
  }

  try {
    await db.query(
      'INSERT INTO followers (follower_id, following_id) VALUES ($1, $2)',
      [req.user.id, targetId]
    );
    res.status(201).json({ message: 'Now following.' });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'You already follow this user.' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to follow user.' });
  }
});

// DELETE /api/follow/:userId - unfollow a user
router.delete('/:userId', authMiddleware, async (req, res) => {
  try {
    await db.query(
      'DELETE FROM followers WHERE follower_id = $1 AND following_id = $2',
      [req.user.id, req.params.userId]
    );
    res.json({ message: 'Unfollowed.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to unfollow user.' });
  }
});

// GET /api/follow/:userId/status - is the logged-in user following this person?
router.get('/:userId/status', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT 1 FROM followers WHERE follower_id = $1 AND following_id = $2',
      [req.user.id, req.params.userId]
    );
    res.json({ following: result.rows.length > 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to check follow status.' });
  }
});

module.exports = router;