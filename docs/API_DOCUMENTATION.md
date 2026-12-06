# BlogSphere – API Documentation

Base URL: `http://localhost:5000/api` (development)

Authentication: Bearer token in `Authorization: Bearer <token>` header, or `token` cookie.

---

## Auth

### POST /api/auth/register

Create a new user account.

**Body:**
```json
{
  "name": "Alice Chen",
  "email": "alice@example.com",
  "password": "mypassword"
}
```

**Response 201:**
```json
{
  "token": "<jwt>",
  "user": { "_id": "...", "name": "Alice Chen", "email": "alice@example.com", "avatar": "", "bio": "", "createdAt": "..." }
}
```

**Errors:** 400 (validation), 409 (email taken)

---

### POST /api/auth/login

**Body:** `{ "email": "...", "password": "..." }`

**Response 200:** Same shape as register.

**Errors:** 400 (validation), 401 (invalid credentials)

---

### POST /api/auth/logout

Clears the token cookie. No body required.

**Response 200:** `{ "message": "Logged out successfully." }`

---

### GET /api/auth/me _(protected)_

Returns the currently authenticated user.

**Response 200:** `{ "user": { ... } }`

---

## Blogs

### GET /api/blogs

List published blogs.

**Query params:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | number | 1 | Page number |
| `limit` | number | 9 | Results per page (max 50) |
| `sort` | string | newest | `newest`, `oldest`, `popular` |
| `category` | string | – | Filter by category |
| `search` | string | – | Full-text search (title, description, tags) |

**Response 200:**
```json
{
  "blogs": [ { ...blog, "author": { "name": "...", "avatar": "...", "bio": "..." } } ],
  "pagination": { "total": 42, "page": 1, "limit": 9, "totalPages": 5 }
}
```

---

### GET /api/blogs/:slug

Get a single published blog by slug. Each call increments `views`.

**Response 200:** `{ "blog": { ...blog, "author": {...} }, "related": [ ...up to 3 ] }`

**Errors:** 404

---

### POST /api/blogs _(protected)_

Create a blog.

**Body:**
```json
{
  "title": "My First Blog",
  "description": "A short summary.",
  "content": "Full Markdown content...",
  "coverImage": "https://...",
  "category": "Technology",
  "tags": ["javascript", "web"],
  "status": "draft"
}
```

**Response 201:** `{ "blog": { ... } }`

---

### PUT /api/blogs/:id _(protected, owner only)_

Update a blog. All fields optional.

**Response 200:** `{ "blog": { ... } }`

**Errors:** 403 (not owner), 404

---

### DELETE /api/blogs/:id _(protected, owner only)_

**Response 200:** `{ "message": "Blog deleted successfully." }`

---

### GET /api/blogs/user/my-blogs _(protected)_

Get the authenticated user's blogs with aggregated stats.

**Query:** `page`, `limit`, `status` (draft|published), `search`

**Response 200:**
```json
{
  "blogs": [...],
  "stats": { "totalBlogs": 10, "totalPublished": 7, "totalDrafts": 3 },
  "pagination": { ... }
}
```

---

### GET /api/blogs/user/:userId

Get a user's published blogs (public).

**Response 200:** `{ "blogs": [...] }`

---

## Users

### GET /api/users/:id

Get a user's public profile and their published blogs.

**Response 200:**
```json
{
  "user": { "_id": "...", "name": "...", "avatar": "...", "bio": "...", "createdAt": "..." },
  "blogs": [...]
}
```

---

### PUT /api/users/profile _(protected)_

Update the authenticated user's profile.

**Body:** `{ "name": "...", "bio": "...", "avatar": "https://..." }`

**Response 200:** `{ "user": { ... } }`
