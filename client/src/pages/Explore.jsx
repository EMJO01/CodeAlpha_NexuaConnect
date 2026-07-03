import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Explore() {
  const { user, token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPosts() {
      try {
        const response = await api.get('/posts/explore');
        setPosts(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);

  async function handleFollow(userId) {
    if (!user) return;
    try {
      await api.post(`/follow/${userId}`, null, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Refresh posts so follow status updates
      const response = await api.get('/posts/explore');
      setPosts(response.data);
    } catch (err) {
      console.error(err);
    }
  }

  if (loading) return <p className="status-message">Loading posts...</p>;

  return (
    <div className="explore-page">
      <h2>Explore</h2>
      {posts.map((post) => (
        <div className="post-card" key={post.id}>
          <div className="post-header">
            <Link to={`/profile/${post.user_id}`}>{post.author_name}</Link>
            {user && post.user_id !== user.id && (
              <button className="follow-btn" onClick={() => handleFollow(post.user_id)}>
                Follow
              </button>
            )}
            <span className="post-date">
              {new Date(post.created_at).toLocaleDateString()}
            </span>
          </div>
          <p className="post-content">{post.content}</p>
          <div className="post-actions">
            <span>♡ {post.like_count}</span>
            <span>{post.comment_count} comments</span>
          </div>
        </div>
      ))}
    </div>
  );
}