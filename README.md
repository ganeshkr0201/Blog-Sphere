# BlogSphere

**Ideas Deserve a Place to Grow.**

BlogSphere is a full-stack MERN blogging platform built with a production-grade architecture — an Express.js REST API, a React frontend, MongoDB persistence, JWT authentication, and end-to-end DevOps automation with Terraform and Ansible.

---

## Features

**Platform**
- Public landing page, Explore page with search/filter/pagination, individual blog detail with Markdown rendering
- Category and tag browsing
- Author profiles

**Authentication**
- JWT-based auth (cookie + Authorization header)
- bcrypt password hashing
- Protected routes, persistent login, duplicate-email prevention

**Blogging**
- Create, edit, delete, and publish blogs
- Markdown editor with live preview, word count, reading time
- Draft / Published status control
- Cover image support

**Dashboard**
- Overview with real database stats
- Recent posts and views chart (Recharts)
- My Blogs with search and status filter
- Profile editing

**DevOps**
- Terraform: AWS EC2 + Security Group provisioning
- Ansible: automated server setup and app deployment
- Nginx: reverse proxy + SPA serving
- GitHub Actions CI: build, test, Terraform validate, Ansible syntax check

---

## Screenshots

Place screenshots in `docs/screenshots/`.

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Tailwind CSS, React Markdown, Recharts |
| Backend | Node.js, Express.js, Mongoose, JWT, bcrypt |
| Database | MongoDB (Atlas or local) |
| Auth | JWT + secure cookies |
| Validation | express-validator, React Hook Form |
| Infrastructure | Terraform, AWS EC2 |
| Configuration | Ansible |
| Web Server | Nginx |
| CI/CD | GitHub Actions |

---

## Project Structure

```
blogsphere/
├── client/              React frontend (Vite)
│   └── src/
│       ├── components/  Reusable UI components
│       ├── context/     Auth & Theme contexts
│       ├── pages/       Route-level page components
│       ├── routes/      ProtectedRoute wrapper
│       ├── services/    Axios API service
│       └── utils/       Helpers (date, categories, etc.)
│
├── server/              Express.js backend
│   ├── config/          Database connection
│   ├── controllers/     Route handlers
│   ├── middleware/       Auth & error handling
│   ├── models/          Mongoose schemas
│   ├── routes/          API route definitions
│   ├── tests/           Supertest API tests
│   ├── utils/           JWT helpers, seed script
│   └── validators/      Input validation rules
│
├── infrastructure/
│   ├── terraform/       AWS IaC configuration
│   ├── ansible/         Server setup & deployment playbooks
│   └── scripts/         deploy.sh, destroy.sh
│
├── .github/workflows/   GitHub Actions CI
└── docs/                Architecture, API, and DevOps guides
```

---

## Local Setup

### Prerequisites

- Node.js 18+ and npm
- MongoDB (local or Atlas URI)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/blogsphere.git
cd blogsphere
```

### 2. Configure the backend

```bash
cd server
cp .env.example .env
# Edit .env and fill in your MONGO_URI and JWT_SECRET
```

### 3. Configure the frontend (optional)

The Vite dev server proxies `/api` to `http://localhost:5000` automatically. No `.env` needed for local development.

### 4. Install dependencies

```bash
# Backend
cd server && npm install

# Frontend
cd ../client && npm install
```

### 5. Seed the database (optional)

```bash
cd server
npm run seed
```

This creates 3 demo users and sample blogs. Credentials are printed to the console.

### 6. Start the development servers

In separate terminals:

```bash
# Terminal 1 – backend
cd server && npm run dev

# Terminal 2 – frontend
cd client && npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Environment Variables

### server/.env

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port (default 5000) | No |
| `NODE_ENV` | `development` / `production` / `test` | Yes |
| `MONGO_URI` | MongoDB connection string | Yes |
| `JWT_SECRET` | Long random string for signing JWTs | Yes |
| `JWT_EXPIRES_IN` | Token expiry (default `7d`) | No |
| `CLIENT_URL` | Frontend origin for CORS | Yes |
| `RATE_LIMIT_MAX` | Max requests per window (default 100) | No |

---

## API Documentation

See [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) for the full reference.

**Quick reference:**

```
POST   /api/auth/register        Register user
POST   /api/auth/login           Login
POST   /api/auth/logout          Logout
GET    /api/auth/me              Get current user (protected)

GET    /api/blogs                List blogs (search, filter, sort, paginate)
GET    /api/blogs/:slug          Get blog by slug (increments views)
POST   /api/blogs                Create blog (protected)
PUT    /api/blogs/:id            Update blog (protected, owner only)
DELETE /api/blogs/:id            Delete blog (protected, owner only)
GET    /api/blogs/user/my-blogs  My blogs with stats (protected)
GET    /api/blogs/user/:userId   User's public blogs

GET    /api/users/:id            Get user profile
PUT    /api/users/profile        Update profile (protected)
```

---

## Running Tests

```bash
cd server && npm test
```

The test suite uses an in-memory MongoDB instance — no database configuration needed.

---

## Terraform Setup

See [docs/DEVOPS_GUIDE.md](docs/DEVOPS_GUIDE.md) for the full guide.

```bash
cd infrastructure/terraform

# 1. Copy and fill in variables
cp terraform.tfvars.example terraform.tfvars

# 2. Initialize
terraform init

# 3. Validate
terraform validate

# 4. Preview
terraform plan

# 5. Apply (creates AWS resources – may incur charges)
terraform apply

# 6. When done
terraform destroy
```

---

## Ansible Deployment

```bash
cd infrastructure/ansible

# 1. Copy and fill in inventory
cp inventory/hosts.ini.example inventory/hosts.ini

# 2. Run full setup + deployment
ansible-playbook -i inventory/hosts.ini playbooks/site.yml

# 3. Update Nginx only
ansible-playbook -i inventory/hosts.ini playbooks/configure_nginx.yml
```

---

## GitHub Actions CI

The `.github/workflows/ci.yml` pipeline runs on push and PR:

1. **Frontend**: install, lint, production build
2. **Backend**: install, run tests
3. **Terraform**: validate, fmt check
4. **Ansible**: syntax checks

---

## Cleanup

To stop local servers, Ctrl+C in both terminals.

To destroy AWS infrastructure:

```bash
cd infrastructure/scripts && ./destroy.sh
```

---

## Known Limitations

- **Image uploads**: cover images are URLs only; direct file upload is not implemented.
- **Rich text editor**: a plain Markdown textarea is used (no WYSIWYG toolbar). A library like `@uiw/react-md-editor` can be added.
- **Newsletter**: the subscription form UI is a demo and does not send emails.
- **Domains / HTTPS**: the Nginx template supports HTTPS but requires a domain and TLS certificate (e.g., via Certbot).
- **Terraform state**: by default, state is stored locally. For teams, configure the S3 backend in `providers.tf`.
