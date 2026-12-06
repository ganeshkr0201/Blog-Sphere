# BlogSphere – Architecture

## System Architecture

```
┌─────────────────────────────────────────────────────┐
│                      Client                          │
│   React (Vite)  ·  Tailwind CSS  ·  React Router    │
│   Axios  ·  React Hook Form  ·  Recharts             │
└──────────────────────┬──────────────────────────────┘
                       │  HTTP (dev: Vite proxy; prod: Nginx)
┌──────────────────────▼──────────────────────────────┐
│                    Nginx                             │
│   - Serves /client/dist (SPA)                        │
│   - Proxies /api/* to Express                        │
└──────────────────────┬──────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────┐
│               Express.js API (port 5000)             │
│                                                      │
│  Auth routes    →  authController                    │
│  Blog routes    →  blogController                    │
│  User routes    →  userController                    │
│                                                      │
│  Middleware:                                         │
│    helmet  ·  cors  ·  rate-limit  ·  cookie-parser  │
│    protect (JWT auth)  ·  errorHandler               │
└──────────────────────┬──────────────────────────────┘
                       │  Mongoose
┌──────────────────────▼──────────────────────────────┐
│                   MongoDB Atlas                      │
│   Collections: users · blogs                         │
└─────────────────────────────────────────────────────┘
```

## Infrastructure Architecture

```
GitHub Repository
      │
      ├── GitHub Actions CI ──→ validate / test / build
      │
      └── developer runs deploy.sh
            │
            ├── Terraform apply
            │       └── AWS EC2 instance + Security Group
            │
            └── Ansible site.yml
                    ├── Ubuntu apt update
                    ├── Node.js 20 LTS + PM2
                    ├── Nginx install + config
                    ├── git clone repository
                    ├── npm install (server + client)
                    ├── npm run build (React)
                    ├── pm2 start server.js
                    └── nginx reload
```

## Data Flow – Request Lifecycle

1. Browser sends request to `yourdomain.com`
2. Nginx receives the request on port 80/443
3. If path starts with `/api/`, Nginx proxies to `localhost:5000`
4. Express middleware chain: CORS → Helmet → rate limit → cookie-parser → body-parser
5. Auth middleware (`protect`) validates JWT from header or cookie
6. Controller handles business logic, calls Mongoose models
7. MongoDB Atlas returns data
8. Response flows back through Express → Nginx → Browser

## Security Layers

| Layer | Mechanism |
|-------|-----------|
| Passwords | bcrypt (cost factor 12) |
| Sessions | JWT (HS256, 7-day expiry) |
| Transport | Secure HTTP-only cookie in production |
| API | Helmet headers, CORS whitelist, rate limiting |
| Authorization | Server-side ownership check (never trust client-supplied IDs) |
| Infrastructure | EC2 SSH restricted to trusted CIDR, encrypted EBS |

## Key Design Decisions

- **ESM throughout** – both server and client use `type: "module"` for consistency.
- **Slug generation on save** – the Blog model auto-generates a URL-safe slug, deduplicating with a timestamp suffix.
- **Reading time computed server-side** – stored in the database for fast retrieval; recalculated whenever content changes.
- **Text search index** – MongoDB text index on `title`, `description`, and `tags` enables full-text search without an external search engine.
- **Lazy-loaded pages** – React Suspense + `React.lazy` splits each route into a separate bundle for fast initial load.
