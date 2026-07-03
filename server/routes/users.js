const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/auth');

// GET /api/users/:id — get a user's public profile
// Why this exists: Profile pages need user data independently of post data.
// A user with 0 posts should still have a visible profile.
// This is a PUBLIC route — you don't need to be logged in to view someone's profile.
router.get('/:id', async (req, res) => {
  try {
    const userResult = await db.query(
      'SELECT id, name, bio, avatar_url, created_at FROM users WHERE id = $1',
      [req.params.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Get their post count separately — clean, single-purpose queries
    const postCount = await db.query(
      'SELECT COUNT(*) FROM posts WHERE user_id = $1',
      [req.params.id]
    );

    // Get follower/following counts — important social signals on a profile
    const followerCount = await db.query(
      'SELECT COUNT(*) FROM followers WHERE following_id = $1',
      [req.params.id]
    );
    const followingCount = await db.query(
      'SELECT COUNT(*) FROM followers WHERE follower_id = $1',
      [req.params.id]
    );

    res.json({
      ...userResult.rows[0],
      post_count: postCount.rows[0].count,
      follower_count: followerCount.rows[0].count,
      following_count: followingCount.rows[0].count,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch profile.' });
  }
});

// GET /api/users/:id/posts — get all posts by a specific user
router.get('/:id/posts', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT p.*, u.name AS author_name, u.avatar_url AS author_avatar,
        COUNT(DISTINCT l.user_id) AS like_count,
        COUNT(DISTINCT c.id) AS comment_count
       FROM posts p
       JOIN users u ON p.user_id = u.id
       LEFT JOIN likes l ON l.post_id = p.id
       LEFT JOIN comments c ON c.post_id = p.id
       WHERE p.user_id = $1
       GROUP BY p.id, u.name, u.avatar_url
       ORDER BY p.created_at DESC`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch user posts.' });
  }
});

module.exports = router;