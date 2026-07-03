import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProfile() {
      try {
        // Two clean, independent fetches — profile data and post data separately
        const [profileRes, postsRes] = await Promise.all([
          api.get(`/users/${id}`),
          api.get(`/users/${id}/posts`),
        ]);
        setProfile(profileRes.data);
        setPosts(postsRes.data);

        // Check follow status only if logged in and viewing someone else
        if (user && user.id !== parseInt(id)) {
          const followRes = await api.get(`/follow/${id}/status`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setFollowing(followRes.data.following);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [id, user, token]);

  async function toggleFollow() {
    try {
      if (following) {
        await api.delete(`/follow/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFollowing(false);
        // Update follower count locally
        setProfile(prev => ({
          ...prev,
          follower_count: String(parseInt(prev.follower_count) - 1)
        }));
      } else {
        await api.post(`/follow/${id}`, null, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFollowing(true);
        setProfile(prev => ({
          ...prev,
          follower_count: String(parseInt(prev.follower_count) + 1)
        }));
      }
    } catch (err) {
      console.error(err);
    }
  }

  if (loading) return <p className="status-message">Loading profile...</p>;
  if (!profile) return <p className="status-message error">User not found.</p>;

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="avatar-placeholder">
          {profile.name.charAt(0).toUpperCase()}
        </div>
        <div className="profile-info">
          <h2>{profile.name}</h2>
          {profile.bio && <p className="bio">{profile.bio}</p>}
          <div className="profile-stats">
            <span><strong>{profile.post_count}</strong> posts</span>
            <span><strong>{profile.follower_count}</strong> followers</span>
            <span><strong>{profile.following_count}</strong> following</span>
          </div>
        </div>
        {user && user.id !== parseInt(id) && (
          <button
            className={following ? 'unfollow-btn' : 'follow-btn'}
            onClick={toggleFollow}
          >
            {following ? 'Unfollow' : 'Follow'}
          </button>
        )}
      </div>

      <div className="profile-posts">
        {posts.length === 0 ? (
          <p className="status-message">No posts yet.</p>
        ) : (
          posts.map((post) => (
            <div className="post-card" key={post.id}>
              <p className="post-content">{post.content}</p>
              <div className="post-actions">
                <span>♡ {post.like_count}</span>
                <span>{post.comment_count} comments</span>
                <span className="post-date">
                  {new Date(post.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}