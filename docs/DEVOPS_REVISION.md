# BlogSphere – DevOps Revision Sheet

---

## Tools at a Glance

| Tool | Role | Without it |
|------|------|------------|
| **Git + GitHub** | Version control + code hosting | No history, no rollback, Ansible can't pull code |
| **GitHub Actions** | CI — auto-runs tests + validates on every push | Broken code deploys silently |
| **Terraform** | Creates AWS infrastructure as code | Manual console clicks, not repeatable |
| **AWS EC2** | The Ubuntu server the app runs on | Nowhere to host the application |
| **Ansible** | Configures the server + deploys the app | Manual SSH commands every time |
| **Nginx** | Web server + reverse proxy on port 80 | Node exposed directly, SPA routing breaks |
| **PM2** | Keeps Node.js alive + survives reboots | App goes offline on crash, never restarts |

---

## The Deployment Flow

```
git push
   │
GitHub Actions CI (lint, test, terraform validate, ansible syntax-check)
   │
terraform apply  →  EC2 server created (Ubuntu, ap-south-1)
   │
ansible-playbook site.yml
   ├── common role   → apt update, base packages, timezone
   ├── nodejs role   → Node.js 20 LTS + PM2
   ├── nginx role    → Nginx install + reverse-proxy config
   └── app role      → git clone, write .env, npm install,
                       npm run build, pm2 start
   │
http://3.109.123.151  ← site is live
```

---

## Tool Summaries

### Git + GitHub
- Tracks every file change with full history
- GitHub is the single source Ansible clones from
- `.gitignore` keeps secrets (`.env`, keys, state) out of the repo
- `git push` → triggers GitHub Actions automatically

### GitHub Actions (`.github/workflows/ci.yml`)
Four jobs run in parallel on every push:
1. **Frontend** — `npm ci` → `eslint` → `npm run build`
2. **Backend** — `npm ci` → `npm test` (27 tests)
3. **Terraform** — `init` → `validate` → `fmt -check`
4. **Ansible** — `--syntax-check` on all playbooks

Nothing deploys automatically — CI only validates.

### Terraform (`infrastructure/terraform/`)
```
terraform init      → download AWS provider plugin
terraform plan      → preview changes (free, nothing created)
terraform apply     → create EC2 + security group + EBS disk
terraform output    → print public IP
terraform destroy   → delete everything, stop billing
```
Key files: `main.tf` (EC2), `security_groups.tf` (firewall),
`variables.tf` (inputs), `terraform.tfvars` (your values, git-ignored)

Security group rules:
- Port 22 → your IP only (SSH)
- Port 80 → open (HTTP)
- Port 443 → open (HTTPS)
- Port 5000 → your IP only (API debug)

### AWS EC2
- t3.micro Ubuntu 22.04 server in Mumbai (`ap-south-1`)
- Encrypted 20GB gp3 EBS disk
- SSH key pair (`blogsphere-key`) is the only login method
- Terraform creates it; Ansible configures it

### Ansible (`infrastructure/ansible/`)
```
ansible -i inventory/hosts.ini blogsphere -m ping         → test SSH
ansible-playbook playbooks/site.yml                       → full setup
ansible-playbook playbooks/deploy_app.yml                 → code update only
ansible-playbook playbooks/configure_nginx.yml            → nginx update only
```
Key files:
- `inventory/hosts.ini` → EC2 IP + SSH key path
- `inventory/group_vars/blogsphere.yml` → repo URL, mongo URI, JWT secret
- `roles/app/templates/backend.env.j2` → generates server `.env`
- `roles/nginx/templates/nginx.conf.j2` → generates Nginx config

### Nginx
- Listens on port 80
- Serves React build from `/opt/blogsphere/client/dist`
- Proxies `/api/*` → `localhost:5000` (Express)
- `try_files $uri /index.html` → SPA routing (page refresh works)
- Adds security headers, gzip, 30-day static asset cache

### PM2
```
pm2 start server.js --name blogsphere-api --cwd /opt/blogsphere/server
pm2 startup systemd    → survive server reboots
pm2 save               → persist process list
pm2 restart blogsphere-api --update-env   → reload .env
pm2 status             → check if running
pm2 logs blogsphere-api --lines 20 --nostream  → view logs
```

---

## Common Issues + Fixes

| Problem | Cause | Fix |
|---------|-------|-----|
| Ansible ping times out | Your IP changed | `curl https://checkip.amazonaws.com` → update `ssh_allowed_cidr` → `terraform apply` |
| PM2 shows `errored` | `.env` not loaded | `pm2 restart blogsphere-api --update-env` |
| `MONGO_URI undefined` | Wrong working dir | Restart with `--cwd /opt/blogsphere/server` |
| Nginx 502 Bad Gateway | PM2/Node not running | `pm2 status`, restart if stopped |
| Site loads but API fails | CORS or wrong port | Check `CLIENT_URL` in `.env`, check Nginx proxy config |
| `terraform apply` fails | Wrong AMI for region | Re-run AMI lookup for your region |

---

## Key File Locations

```
On your Mac:
~/.ssh/blogsphere-key.pem                          SSH private key
infrastructure/terraform/terraform.tfvars          Terraform values (git-ignored)
infrastructure/ansible/inventory/hosts.ini         Server IP (git-ignored)
infrastructure/ansible/inventory/group_vars/
  blogsphere.yml                                   Secrets + repo URL (git-ignored)

On the EC2 server:
/opt/blogsphere/                                   Application root
/opt/blogsphere/server/.env                        Backend environment variables
/opt/blogsphere/client/dist/                       React production build
/etc/nginx/sites-available/blogsphere              Nginx site config
/home/ubuntu/.pm2/logs/blogsphere-api-error.log    Node error logs
```

---

## Commands to Deploy From Scratch

```bash
# 1. AWS credentials
aws configure
aws sts get-caller-identity

# 2. SSH key pair
aws ec2 create-key-pair --key-name blogsphere-key \
  --query 'KeyMaterial' --output text > ~/.ssh/blogsphere-key.pem
chmod 400 ~/.ssh/blogsphere-key.pem

# 3. Terraform
cd infrastructure/terraform
cp terraform.tfvars.example terraform.tfvars   # fill in AMI, IP, key name
terraform init && terraform plan && terraform apply
terraform output public_ip

# 4. Ansible
cd ../ansible
cp inventory/hosts.ini.example inventory/hosts.ini
cp inventory/group_vars/blogsphere.yml.example inventory/group_vars/blogsphere.yml
# edit both files with real IP, repo URL, mongo URI, jwt secret

# 5. Deploy
ansible -i inventory/hosts.ini blogsphere -m ping
ansible-playbook -i inventory/hosts.ini playbooks/site.yml

# 6. Verify
# http://<public-ip>          → site
# http://<public-ip>/api/health → {"status":"ok"}

# 7. Destroy when done
cd ../terraform && terraform destroy
```
