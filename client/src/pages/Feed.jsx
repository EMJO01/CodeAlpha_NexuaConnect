import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import CommentSection from '../components/CommentSection';

export default function Feed() {
  const { user, token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newPost, setNewPost] = useState('');
  const [posting, setPosting] = useState(false);

  const [expandedComments, setExpandedComments] = useState({});

  function toggleComments(postId) {
    setExpandedComments(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  }

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    fetchFeed();
  }, [user, token]);

  async function fetchFeed() {
    try {
      const response = await api.get('/posts/feed', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPosts(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load your feed.');
    } finally {
      setLoading(false);
    }
  }

  async function handlePost(e) {
    e.preventDefault();
    if (!newPost.trim()) return;
    setPosting(true);
    try {
      await api.post(
        '/posts',
        { content: newPost },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewPost('');
      fetchFeed(); // refresh the feed to show the new post immediately
    } catch (err) {
      console.error(err);
    } finally {
      setPosting(false);
    }
  }

  async function toggleLike(post) {
    try {
      if (post.liked_by_me) {
        await api.delete(`/likes/${post.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await api.post(`/likes/${post.id}`, null, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      fetchFeed(); // refresh to show updated like count
    } catch (err) {
      console.error(err);
    }
  }

  if (!user) {
    return (
      <div className="feed-page">
        <h2>Please log in to see your feed</h2>
        <Link to="/login">Go to Login</Link>
      </div>
    );
  }

  if (loading) return <p className="status-message">Loading your feed...</p>;
  if (error) return <p className="status-message error">{error}</p>;

  return (
    <div className="feed-page">
      <form className="new-post-form" onSubmit={handlePost}>
        <textarea
          placeholder="What's on your mind?"
          value={newPost}
          onChange={(e) => setNewPost(e.target.value)}
        />
        <button type="submit" disabled={posting}>
          {posting ? 'Posting...' : 'Post'}
        </button>
      </form>

      {posts.length === 0 ? (
        <p className="status-message">
          Your feed is empty. <Link to="/explore">Explore</Link> and follow some people!
        </p>
      ) : (
        posts.map((post) => (
          <div className="post-card" key={post.id}>
            <div className="post-header">
              <Link to={`/profile/${post.user_id}`}>{post.author_name}</Link>
              <span className="post-date">
                {new Date(post.created_at).toLocaleDateString()}
              </span>
            </div>
            <p className="post-content">{post.content}</p>
            <div className="post-actions">
              <button
                className={post.liked_by_me ? 'liked' : ''}
                onClick={() => toggleLike(post)}
              >
                {post.liked_by_me ? '♥' : '♡'} {post.like_count}
              </button>
              <button onClick={() => toggleComments(post.id)}>
                {expandedComments[post.id] ? '▲' : '▼'} {post.comment_count} comments
              </button>
            </div>
            {expandedComments[post.id] && (
              <CommentSection postId={post.id} onCommentAdded={fetchFeed} />
            )}
          </div>
        ))
      )}
    </div>
  );
}