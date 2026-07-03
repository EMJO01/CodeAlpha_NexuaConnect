# NEXUA Connect — Social Media Platform

A full-stack social media platform built as part of the CodeAlpha Full Stack Development Internship. NEXUA Connect lets users create posts, follow other users, like and comment on content, and see a personalized feed of posts from people they follow — backed by a PostgreSQL relational database modelling a real social graph.

🎥 **Video walkthrough:** _add LinkedIn/YouTube link here_
📦 **GitHub:** https://github.com/EMJO01/CodeAlpha_NexuaConnect

---

## The Real Problem Being Solved

A social platform isn't just "a website where people post things." The real engineering challenge is answering one question efficiently, for every user, every time they open the app:

> *"Given this person's social graph, what content should they see right now — and in what order?"*

This is a graph traversal problem. Every user is a node. Every follow relationship is a directed edge. The feed query traverses that graph to find all posts authored by nodes one hop away from the current user. Everything else in the system — the schema design, the query patterns, the API structure — exists to answer that question correctly and efficiently.

---

## What I Learned Building This

**Graph data modelling** — how to represent a social network (follower/following relationships) in a relational database using a self-referential many-to-many table, and why that structure makes certain queries naturally efficient.

**Preventing the N+1 problem** — why fetching like counts and comment counts in separate per-post queries destroys performance at scale, and how a single SQL query with `JOIN`, `COUNT(DISTINCT)`, `GROUP BY`, and `EXISTS()` subqueries solves this before it starts.

**Database-level constraint enforcement** — using composite `PRIMARY KEY (post_id, user_id)` on the likes table so the database itself prevents duplicate likes, regardless of application code. Using `CHECK (follower_id != following_id)` to make self-following physically impossible at the data layer.

**Stateless JWT authentication** — how the server issues a signed token, never stores it, and verifies it cryptographically on every request — no session table, no server-side state.

**React state architecture** — the distinction between UI state (which comment sections are expanded — lives in React, dies on page refresh) and server state (posts, comments, follow counts — lives in the database, fetched on demand). And how to synchronize them using callback props when a child component changes something the parent needs to know about.

**Lazy loading** — why you don't load all comments for all posts on page load, and why that decision scales from 10 users to 10 million.

---

## Tech Stack

**Frontend:** React (Vite), React Router, Axios, Context API
**Backend:** Node.js, Express.js
**Database:** PostgreSQL
**Auth:** JWT (JSON Web Tokens) + bcrypt

---

## Architecture

```
React (client:5174) → Express REST API (server:5001) → PostgreSQL (social_db)
```

The frontend never queries the database directly. All business logic — who can see what, which posts appear in whose feed, what constitutes a valid follow — lives exclusively in the Express API layer. This means those rules apply equally whether the request comes from the React app, a mobile client, or a raw API call.

---

## Database Schema

Five tables modelling the social graph:

| Table | Purpose |
|---|---|
| `users` | Accounts with hashed passwords and profile data |
| `posts` | Content created by users |
| `comments` | Responses to posts, linked to both post and author |
| `likes` | Junction table: which user liked which post (composite PK prevents duplicates) |
| `followers` | Self-referential junction table: directed follow relationships (CHECK prevents self-follow) |

### The feed query — the intellectual core of the application

```sql
SELECT p.*, u.name AS author_name,
  COUNT(DISTINCT l.user_id) AS like_count,
  COUNT(DISTINCT c.id) AS comment_count,
  EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = $1) AS liked_by_me
FROM posts p
JOIN users u ON p.user_id = u.id
LEFT JOIN likes l ON l.post_id = p.id
LEFT JOIN comments c ON c.post_id = p.id
WHERE p.user_id IN (
  SELECT following_id FROM followers WHERE follower_id = $1
  UNION SELECT $1
)
GROUP BY p.id, u.name, u.avatar_url
ORDER BY p.created_at DESC
```

This single query answers: whose posts to show, how many likes each has, how many comments, and whether the current user already liked each one — in one database round-trip instead of N+1.

---

## Features

- User registration and login with bcrypt-hashed passwords and JWT sessions
- Create and delete posts
- Personalized feed showing posts from followed users (plus your own)
- Explore page to discover all users and content
- Follow and unfollow users
- Like and unlike posts (duplicate likes prevented at database level)
- Comment on posts with lazy-loaded comment sections
- User profiles showing post count, follower count, and following count
- Responsive design

---

## API Endpoints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Login, receive JWT | No |
| GET | `/api/posts/feed` | Personalized feed | Yes |
| GET | `/api/posts/explore` | All posts | No |
| POST | `/api/posts` | Create a post | Yes |
| DELETE | `/api/posts/:id` | Delete own post | Yes |
| POST | `/api/likes/:postId` | Like a post | Yes |
| DELETE | `/api/likes/:postId` | Unlike a post | Yes |
| POST | `/api/follow/:userId` | Follow a user | Yes |
| DELETE | `/api/follow/:userId` | Unfollow a user | Yes |
| GET | `/api/follow/:userId/status` | Check follow status | Yes |
| GET | `/api/comments/:postId` | Get post comments | No |
| POST | `/api/comments/:postId` | Add a comment | Yes |
| GET | `/api/users/:id` | Get user profile | No |
| GET | `/api/users/:id/posts` | Get user's posts | No |

---

## Getting Started

### Prerequisites
- Node.js
- PostgreSQL

### 1. Clone the repository
```bash
git clone https://github.com/EMJO01/CodeAlpha_NexuaConnect.git
cd CodeAlpha_NexuaConnect
```

### 2. Set up the database
```bash
psql -U postgres
CREATE DATABASE social_db;
\c social_db
```
Run the SQL in `server/db/schema.sql` to create all five tables.

### 3. Backend setup
```bash
cd server
npm install
```
Create `server/.env`:
```
PORT=5001
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/social_db
JWT_SECRET=your_random_secret_here
```
```bash
npm run dev
```

### 4. Frontend setup
```bash
cd ../client
npm install
npm run dev
```

Visit `http://localhost:5174`

---

## Author

Joshua Emmanuel — CodeAlpha Full Stack Development Intern