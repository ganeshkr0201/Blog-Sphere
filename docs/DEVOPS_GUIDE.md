# BlogSphere – DevOps Guide

A complete reference for every DevOps tool used in this project: what it is, why it was chosen,
exactly what it does, and what would break if it were removed.

---

## Table of Contents

1. [The Big Picture](#1-the-big-picture)
2. [Git and GitHub](#2-git-and-github)
3. [GitHub Actions](#3-github-actions)
4. [Terraform](#4-terraform)
5. [AWS EC2](#5-aws-ec2)
6. [Ansible](#6-ansible)
7. [Nginx](#7-nginx)
8. [PM2](#8-pm2)
9. [How All Tools Work Together](#9-how-all-tools-work-together)
10. [Quick Command Reference](#10-quick-command-reference)

---

## 1. The Big Picture

BlogSphere is a MERN application that runs on a single Ubuntu server in AWS.
The DevOps layer answers one question: **how does code on a developer's laptop
become a live website that strangers on the internet can visit?**

The answer is a chain of seven tools, each with a distinct responsibility:

```
Developer's machine                AWS cloud                  Internet
─────────────────                  ──────────                 ────────
  Code changes
       │
       ▼
    Git push ──► GitHub ──► GitHub Actions (CI: build, test, validate)
                                   │ (on approval)
                                   ▼
                            Terraform (create server)
                                   │
                                   ▼
                            EC2 Ubuntu server
                                   │
                            Ansible (configure server)
                                   │
                            ┌──────┴──────┐
                            Nginx        PM2
                        (web server)  (Node process)
                            │
                            ▼
                       Visitor's browser ◄── http://3.109.123.151
```

No tool in this chain is optional — removing any one breaks a specific layer.

---

## 2. Git and GitHub

### What it is

Git is version control software that runs on your Mac. GitHub is the cloud
hosting service for Git repositories. Together they track every change ever
made to the codebase and serve as the single source of truth that every other
tool reads from.

### Why it is used

- Every file in the project (code, Ansible playbooks, Terraform config) lives
  in one place with full history.
- Ansible's deploy playbook clones the repository directly from GitHub onto
  the server — the server never receives files any other way.
- GitHub Actions triggers automatically on every `git push`, running CI checks
  without any manual work.
- If a bug is introduced, `git revert` or `git checkout` restores a known-good
  state in seconds.

### What it does in this project

| Action | Effect |
|--------|--------|
| `git add` + `git commit` | Snapshots the current state of files locally |
| `git push origin main` | Uploads the commit to GitHub |
| GitHub stores the repo | Acts as the source Ansible clones from |
| Branch protection (optional) | Prevents pushing directly to `main` without CI passing |

### Files involved

```
.gitignore               Tells Git which files never to commit
                         (secrets, .env, state files, keys, node_modules)
.github/workflows/       GitHub Actions pipeline definitions
```

### What breaks without it

Without Git there is no version history, no rollback, no collaboration, and no
way for GitHub Actions or Ansible to pull the latest code. The entire
automation chain depends on GitHub as the central store. You would have to
manually copy files to the server using `scp` on every update — error-prone
and untrackable.

---

## 3. GitHub Actions

### What it is

GitHub Actions is a CI (Continuous Integration) system built into GitHub.
It runs automated jobs inside fresh virtual machines every time you push code.
The configuration lives in `.github/workflows/ci.yml`.

### Why it is used

Without automated checks, broken code can reach the deployment pipeline silently.
GitHub Actions catches problems the moment they are introduced — before anyone
runs `terraform apply` or `ansible-playbook`.

### What it does in this project

The pipeline runs four parallel jobs on every push to `main` or `develop`, and
on every pull request:

#### Job 1 — Frontend

```yaml
- npm ci                  # install exact dependency versions
- npm run lint            # ESLint checks all .js/.jsx files
- npm run build           # Vite compiles the React app
- upload artifact         # saves the dist/ folder for inspection
```

Catches: syntax errors, unused imports, broken imports, Tailwind class errors,
any build failure.

#### Job 2 — Backend

```yaml
- npm ci
- npm test                # runs 27 Jest API tests against in-memory MongoDB
```

Catches: broken API endpoints, authentication failures, authorization bypasses,
broken search/pagination.

#### Job 3 — Terraform Validate

```yaml
- terraform init -backend=false   # downloads provider, no AWS calls
- terraform validate              # checks HCL syntax
- terraform fmt -check            # checks formatting consistency
```

Catches: syntax errors in `.tf` files, invalid resource arguments, typos in
variable references — before anyone touches AWS.

#### Job 4 — Ansible Syntax Check

```yaml
- pip install ansible
- ansible-playbook --syntax-check site.yml
- ansible-playbook --syntax-check deploy_app.yml
- ansible-playbook --syntax-check configure_nginx.yml
```

Catches: YAML indentation errors, missing role references, undefined variables
in playbooks — without connecting to any server.

#### Final summary job

Waits for all four jobs and reports a single pass/fail. The pipeline fails
the moment any single job fails, so you always know the repo is in a
deployable state.

### What breaks without it

Every push is a gamble. A missing import in a React component, a broken API
route, or a typo in a Terraform resource goes undetected until it causes a
failed deployment or a bug in production. With a team, broken code gets merged
silently. CI turns "hope it works" into a verifiable guarantee.

---

## 4. Terraform

### What it is

Terraform is an Infrastructure as Code tool made by HashiCorp. You describe
AWS resources in `.tf` files (HCL language), and Terraform talks to the AWS
API to create, update, or delete them. The key idea: infrastructure is
described as code, stored in Git, and reproduced exactly on demand.

### Why it is used

Without Terraform you would click through the AWS Console by hand to create
the EC2 instance, security group, and EBS volume. This is not repeatable —
the next time you need a server (new region, staging environment, after a
disaster) you click through it all again, possibly forgetting a setting.
Terraform makes the whole thing a single command.

### Files in this project

```
infrastructure/terraform/
├── providers.tf          Declares the AWS provider and version (~1.6)
├── variables.tf          All configurable inputs with descriptions and defaults
├── main.tf               EC2 instance: AMI, type, key pair, EBS, user_data
├── security_groups.tf    Firewall rules: SSH (your IP), HTTP, HTTPS, port 5000
├── outputs.tf            What Terraform prints after apply: IP, DNS, instance ID
└── terraform.tfvars      Your actual values (git-ignored, never committed)
    terraform.tfvars.example  Template showing what values are needed
```

### How it works step by step

```
terraform init
```
Downloads the HashiCorp AWS provider plugin into `.terraform/`. Like
`npm install` — only needed once per machine, or after changing providers.

```
terraform plan
```
Terraform reads your `.tf` files and your `terraform.tfstate` (the record of
what already exists), calls AWS read-only APIs to compare, then prints a
diff — `+` create, `~` modify, `-` destroy. Nothing changes. This is your
safety review. Always run plan before apply.

```
terraform apply
```
Executes the plan. Terraform calls the AWS API to:
1. Create the security group (firewall rules).
2. Create the EC2 instance using the AMI, attach the key pair and security group.
3. Attach and encrypt the EBS volume.
4. Run the `user_data` bootstrap script (installs curl, wget, git, unzip).
5. Write everything to `terraform.tfstate`.

After apply completes, `terraform output public_ip` prints the server's IP.

```
terraform apply   (second run, after changing ssh_allowed_cidr)
```
Terraform compares the new config to the state, sees only the security group
rule changed, and updates just that — the EC2 instance is untouched. This is
idempotent infrastructure management.

```
terraform destroy
```
Reads `terraform.tfstate`, deletes every resource it created: EBS volume, EC2
instance, security group. Billing stops within minutes.

### Variables used

| Variable | Purpose |
|----------|---------|
| `aws_region` | Which AWS region to deploy in (e.g. `ap-south-1`) |
| `instance_type` | Server size (e.g. `t3.micro` for free tier) |
| `ami_id` | Ubuntu 22.04 image ID for the chosen region |
| `key_pair_name` | Name of the SSH key pair to embed in the server |
| `ssh_allowed_cidr` | Your IP address — only source allowed to SSH |
| `volume_size_gb` | EBS disk size in GB |
| `app_name` | Used in resource names and tags |
| `environment` | `production`, `staging`, etc. — used in tags |

### What breaks without it

You create the server manually in the AWS Console. This works once but:
- It is not reproducible — a fresh environment requires remembering every
  setting.
- There is no version history of infrastructure changes.
- The security group might be misconfigured (SSH open to the world).
- `terraform destroy` becomes "click through the console and hope you delete
  everything." Forgotten resources keep billing.
- Staging/production parity is impossible — each environment drifts.

---

## 5. AWS EC2

### What it is

EC2 (Elastic Compute Cloud) is AWS's virtual machine service. An EC2 instance
is a Linux server running in an AWS data center that you rent by the hour.

### Why it is used

The application needs a computer on the internet that runs 24/7. EC2 provides
that computer without requiring physical hardware. Terraform creates it,
Ansible configures it, and Nginx + PM2 keep the application running on it.

### What runs on the EC2 instance in this project

```
Ubuntu 22.04 LTS (the operating system)
├── Nginx (port 80)       Receives all HTTP traffic
│   ├── Serves /opt/blogsphere/client/dist  (React build)
│   └── Proxies /api/* → localhost:5000     (Node API)
└── PM2 (port 5000)       Manages the Node.js process
    └── Node.js (Express)
        └── Connects to MongoDB Atlas (external, not on EC2)
```

### Key configuration choices

| Setting | Value | Reason |
|---------|-------|--------|
| AMI | Ubuntu 22.04 LTS | Stable LTS, Ansible playbooks written for apt/Ubuntu |
| Instance type | t3.micro | Free-tier eligible, sufficient for a demo/academic project |
| EBS volume | gp3, 20GB, encrypted | Encrypted at rest; gp3 is cheaper and faster than gp2 |
| Public IP | Assigned by AWS | Required so browsers can reach the server |
| SSH key | blogsphere-key | Only way to log in — password auth is disabled |

### Security group (firewall) rules

| Port | Source | Purpose |
|------|--------|---------|
| 22 | Your IP only (`/32`) | SSH for administration and Ansible |
| 80 | Anywhere | HTTP — the website |
| 443 | Anywhere | HTTPS — ready for when a domain and TLS are added |
| 5000 | Your IP only | Direct Node API access for debugging |

Port 22 is restricted to your IP because bots continuously scan port 22 across
the entire internet. Restricting it eliminates that entire attack surface.

### What breaks without it

There is no server. The application exists only on your laptop. No one outside
your network can visit it. Everything else in the DevOps stack — Ansible,
Nginx, PM2 — has nowhere to run.

---

## 6. Ansible

### What it is

Ansible is a configuration management and deployment automation tool.
You write tasks in YAML (called playbooks), and Ansible executes them on
remote servers over SSH — no agent needs to be installed on the server.

### Why it is used

After Terraform creates a blank Ubuntu server, that server knows nothing about
Node.js, Nginx, or BlogSphere. Ansible bridges that gap: it turns a fresh
Ubuntu box into a fully configured application server automatically, in a
repeatable and idempotent way (running it twice does not break anything).

### File structure

```
infrastructure/ansible/
├── inventory/
│   ├── hosts.ini                   IP address of the EC2 server + SSH key path
│   └── group_vars/
│       └── blogsphere.yml          repo_url, mongo_uri, jwt_secret (git-ignored)
└── playbooks/
    ├── site.yml                    Master playbook — runs all four roles in order
    ├── install_dependencies.yml    Runs: common, nodejs, nginx roles
    ├── configure_nginx.yml         Runs: nginx role only (for config updates)
    ├── deploy_app.yml              Runs: app role only (for code updates)
    └── roles/
        ├── common/                 apt update, base packages, timezone
        ├── nodejs/                 Node.js 20 LTS via NodeSource, PM2
        ├── nginx/                  Nginx install + reverse-proxy config
        └── app/                    Clone repo, write .env, npm install,
                                    npm run build, PM2 start, PM2 save
```

### What each role does

#### Role: common
- Runs `apt-get update` to refresh package lists.
- Installs base tools: `curl`, `wget`, `git`, `unzip`, `build-essential`,
  `gnupg`, `ca-certificates`.
- Sets server timezone to UTC (consistent log timestamps).

#### Role: nodejs
- Adds the NodeSource GPG key (verifies packages are from NodeSource, not
  a compromised mirror).
- Adds the NodeSource apt repository for Node.js 20 LTS.
- Installs `nodejs` (includes npm).
- Installs PM2 globally via npm.
- Prints installed Node and npm versions to the playbook output.

#### Role: nginx
- Installs Nginx via apt.
- Renders `nginx.conf.j2` with server-specific variables (IP, port, paths)
  and writes it to `/etc/nginx/sites-available/blogsphere`.
- Creates a symlink in `sites-enabled` to activate the site.
- Removes the default Nginx site so only BlogSphere is served.
- Runs `nginx -t` to validate the config before reloading.
- Enables Nginx in systemd (starts on reboot).
- Triggers a Nginx reload handler whenever the config changes.

#### Role: app
- Fails immediately with a clear message if `repo_url` is a placeholder
  (prevents a silent broken deploy).
- Creates `/opt/blogsphere/` owned by the `ubuntu` user.
- Runs `git clone` or `git pull` to get the latest code from GitHub.
- Renders `backend.env.j2` with `mongo_uri`, `jwt_secret`, and other values
  into `/opt/blogsphere/server/.env` (permissions 0600 — owner-read-only).
- Runs `npm ci --omit=dev` in the server directory.
- Runs `npm ci` in the client directory.
- Runs `npm run build` in the client directory (produces `dist/`).
- Runs `pm2 startup systemd` to register PM2 as a systemd service.
- Starts the Express API: `pm2 start server.js --name blogsphere-api --cwd /opt/blogsphere/server`.
- Runs `pm2 save` to persist the process list across reboots.

### Idempotency

Every Ansible task is designed to be safe to re-run. `git clone` becomes
`git pull` if the directory exists. `npm install` skips already-installed
packages. `pm2 start` becomes `pm2 restart` if the process exists.
Running the full playbook twice produces the same result as running it once.

### Templates

Ansible uses Jinja2 templates (`.j2` files) to generate config files with
the right values for each environment:

`backend.env.j2` → `/opt/blogsphere/server/.env`
```
MONGO_URI={{ mongo_uri }}
JWT_SECRET={{ jwt_secret }}
PORT={{ backend_port }}
NODE_ENV={{ node_env }}
CLIENT_URL=http://{{ ansible_host }}
```

`nginx.conf.j2` → `/etc/nginx/sites-available/blogsphere`
```
proxy_pass http://127.0.0.1:{{ backend_port }};
root {{ app_dir }}/client/dist;
```

Values come from `group_vars/blogsphere.yml`. Nothing is hardcoded.

### What breaks without it

You SSH into the server manually and type every installation command by hand:
`apt install nodejs`, `npm install -g pm2`, install Nginx, write the Nginx
config, write the `.env`, run `npm install` and `npm run build`, start PM2.
Every new server or update requires repeating all of this. One missed step
causes a production incident. There is no audit trail of what was done.
Configuration drift between servers (staging vs. production) is inevitable.

---

## 7. Nginx

### What it is

Nginx is a high-performance web server and reverse proxy. It sits in front
of the Node.js application and handles all incoming HTTP traffic on port 80.

### Why it is used

Node.js (Express) can technically serve HTTP on its own, but it should not be
exposed directly to the internet for three reasons:
1. **Static files:** Nginx serves the React build (HTML, CSS, JS, images)
   extremely efficiently from disk — far faster than Node streaming files.
2. **Reverse proxy:** Nginx forwards only `/api/*` requests to Node, handling
   connection management, timeouts, and headers properly.
3. **Security:** Nginx provides security headers, request size limits, and
   rate-limiting capabilities before requests ever reach your application code.

### What it does in this project

```nginx
server {
    listen 80;

    # Serve React SPA
    root /opt/blogsphere/client/dist;
    location / {
        try_files $uri $uri/ /index.html;   # SPA routing fallback
    }

    # Proxy API requests to Express
    location /api/ {
        proxy_pass http://127.0.0.1:5000;
    }

    # Cache static assets 30 days
    location ~* \.(js|css|png|jpg|svg|woff2)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";
    add_header X-XSS-Protection "1; mode=block";

    # Gzip compression
    gzip on;
    gzip_types text/plain application/json application/javascript text/css;
}
```

### SPA routing explained

React Router handles navigation client-side (e.g. `/dashboard/create`).
When a user refreshes that URL, the browser asks the server for
`/dashboard/create`. Without `try_files $uri /index.html`, Nginx would return
404 because there is no file at that path. The fallback sends `index.html`
for every non-API, non-asset path, letting React Router take over.

### What breaks without it

Without Nginx, you would expose the Node.js Express server directly on
port 80. This works but:
- Serving thousands of static files through Node is significantly slower.
- SPA routing breaks on page refresh.
- Security headers must be added manually in Express middleware.
- Enabling HTTPS later requires significant Express reconfiguration; with
  Nginx it is one Certbot command.
- No request buffering — a slow client can tie up a Node worker.

---

## 8. PM2

### What it is

PM2 is a process manager for Node.js applications. It starts your Node
process, restarts it if it crashes, and registers it with systemd so it
survives server reboots.

### Why it is used

Node.js is a single process. If that process crashes (unhandled exception,
out-of-memory, etc.) the application goes offline and stays offline until
someone manually restarts it. PM2 makes the application self-healing.

### What it does in this project

```bash
pm2 start server.js --name blogsphere-api --cwd /opt/blogsphere/server
```
- Starts the Express server as a background daemon.
- Names it `blogsphere-api` for identification.
- Sets the working directory so `.env` is found correctly.
- Writes logs to `/home/ubuntu/.pm2/logs/blogsphere-api-out.log`
  and `blogsphere-api-error.log`.

```bash
pm2 startup systemd
pm2 save
```
- `startup` generates a systemd unit file so PM2 itself starts on boot.
- `save` persists the current process list (blogsphere-api) so PM2 restarts
  it automatically after a reboot.

```bash
pm2 restart blogsphere-api --update-env
```
Used after updating `.env` — restarts the process and reloads environment
variables from the file.

### Useful PM2 commands (run on the server)

```bash
pm2 status                              # show all processes and status
pm2 logs blogsphere-api --lines 50      # live tail of logs
pm2 logs blogsphere-api --nostream      # last N lines, then exit
pm2 restart blogsphere-api --update-env # restart + reload .env
pm2 stop blogsphere-api                 # stop without deleting
pm2 delete blogsphere-api               # remove from PM2 entirely
pm2 monit                               # real-time CPU/memory dashboard
```

### What breaks without it

You run `node server.js &` and it works until it crashes — then the site goes
offline silently. You SSH in, notice it is down, and restart it manually.
On a server reboot (AWS maintenance, OS update) the process never comes back.
There are no logs in a consistent location. In a production context this
means unnoticed downtime.

---

## 9. How All Tools Work Together

This section shows the full chain from a code change to a live update on
the server.

### First-time deployment

```
1. Developer writes code
       │
2. git push origin main
       │
3. GitHub Actions runs CI (3-5 minutes)
   ├── Frontend: lint + build ✅
   ├── Backend: 27 tests pass ✅
   ├── Terraform: validate ✅
   └── Ansible: syntax-check ✅
       │
4. Developer runs: terraform apply
   └── AWS API creates:
       ├── Security group (firewall rules)
       └── EC2 instance (Ubuntu 22.04, t3.micro, ap-south-1)
           └── EBS volume attached, encrypted
       │
5. Developer fills in hosts.ini (EC2 IP) and group_vars/blogsphere.yml
       │
6. ansible-playbook playbooks/site.yml
   ├── common role:   apt update, base packages, timezone
   ├── nodejs role:   Node.js 20 LTS, PM2
   ├── nginx role:    Nginx install + reverse-proxy config → port 80
   └── app role:      git clone, .env written, npm install,
                      npm run build, PM2 start, PM2 save
       │
7. http://3.109.123.151 is live
```

### Code update (after first deployment)

```
1. git push origin main
       │
2. GitHub Actions CI passes ✅
       │
3. ansible-playbook playbooks/deploy_app.yml
   └── app role:   git pull, npm install (if deps changed),
                   npm run build, pm2 restart
       │
4. Updated site is live — zero SSH required
```

### What each tool owns

```
Git/GitHub     ──► source of truth for all code and config
GitHub Actions ──► quality gate: nothing deploys if tests or build fail
Terraform      ──► creates and destroys AWS infrastructure
AWS EC2        ──► the actual computer the application runs on
Ansible        ──► configures that computer and deploys the application
Nginx          ──► receives web traffic, serves static files, proxies API
PM2            ──► keeps the Node.js process alive 24/7
```

### Failure scenarios

| Failure | Effect | Recovery |
|---------|--------|----------|
| Node process crashes | PM2 restarts it in <1s | Automatic |
| Server reboots | PM2 + systemd restart Node; Nginx auto-starts | Automatic |
| Your IP changes | SSH blocked by security group | Update `ssh_allowed_cidr` → `terraform apply` |
| Bad code pushed | GitHub Actions fails, deploy blocked | Fix code, push again |
| `.env` missing/wrong | Node starts but MongoDB errors; `pm2 status` shows errored | Fix `group_vars`, re-run `deploy_app.yml` |
| Nginx misconfigured | Port 80 returns 502/404 | `sudo nginx -t` on server, fix config, `sudo nginx -s reload` |

---

## 10. Quick Command Reference

### Terraform

```bash
cd infrastructure/terraform
terraform init                  # first time / after provider changes
terraform plan                  # preview changes (free, no AWS calls)
terraform apply                 # provision infrastructure
terraform output public_ip      # print server IP
terraform apply                 # update (e.g. new ssh_allowed_cidr)
terraform destroy               # destroy everything — stops billing
```

### Ansible

```bash
cd infrastructure/ansible

# test connectivity
ansible -i inventory/hosts.ini blogsphere -m ping

# full setup (first deployment)
ansible-playbook -i inventory/hosts.ini playbooks/site.yml

# code update only (after git push)
ansible-playbook -i inventory/hosts.ini playbooks/deploy_app.yml

# nginx config update only
ansible-playbook -i inventory/hosts.ini playbooks/configure_nginx.yml

# system dependencies update only
ansible-playbook -i inventory/hosts.ini playbooks/install_dependencies.yml
```

### PM2 (run via Ansible — no SSH required)

```bash
# check status
ansible -i inventory/hosts.ini blogsphere -m shell \
  -a "pm2 status" --become --become-user=ubuntu

# restart with fresh env
ansible -i inventory/hosts.ini blogsphere -m shell \
  -a "pm2 restart blogsphere-api --update-env && pm2 save" \
  --become --become-user=ubuntu

# view logs
ansible -i inventory/hosts.ini blogsphere -m shell \
  -a "pm2 logs blogsphere-api --lines 30 --nostream" \
  --become --become-user=ubuntu
```

### GitHub Actions

No commands to run — triggers automatically on `git push` to `main` or `develop`.
View results at: https://github.com/ganeshkr0201/Blog-Sphere/actions

### Full deployment script (Terraform + Ansible in one)

```bash
./infrastructure/scripts/deploy.sh           # init + plan + confirm + apply + ansible
./infrastructure/scripts/deploy.sh --ansible # skip Terraform, run Ansible only
./infrastructure/scripts/destroy.sh          # destroy with confirmation prompt
```
