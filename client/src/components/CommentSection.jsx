import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function CommentSection({ postId, onCommentAdded }) {
  const { user, token } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function fetchComments() {
      try {
        const response = await api.get(`/comments/${postId}`);
        setComments(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchComments();
  }, [postId]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    try {
      const response = await api.post(
        `/comments/${postId}`,
        { content: newComment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComments(prev => [...prev, response.data]);
      setNewComment('');
      if (onCommentAdded) onCommentAdded();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="status-message">Loading comments...</p>;

  return (
    <div className="comment-section">
      {comments.length === 0 ? (
        <p className="no-comments">No comments yet. Be the first.</p>
      ) : (
        comments.map((comment) => (
          <div className="comment" key={comment.id}>
            <span className="comment-author">{comment.author_name}</span>
            <span className="comment-content">{comment.content}</span>
            <span className="comment-date">
              {new Date(comment.created_at).toLocaleDateString()}
            </span>
          </div>
        ))
      )}

      {user && (
        <form onSubmit={handleSubmit} className="comment-form">
          <input
            type="text"
            placeholder="Write a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <button type="submit" disabled={submitting}>
            {submitting ? '...' : 'Post'}
          </button>
        </form>
      )}
    </div>
  );
}