# BlogSphere – DevOps Guide

## Overview

BlogSphere's DevOps stack automates infrastructure provisioning and application deployment from scratch:

1. **Terraform** provisions an AWS EC2 instance and security group.
2. **Ansible** installs Node.js, Nginx, and PM2, then deploys the application.
3. **Nginx** serves the React build and proxies `/api/*` to the Express backend.
4. **GitHub Actions** validates all of the above on every push.

---

## Terraform

### Prerequisites

- Terraform 1.6+ installed
- AWS CLI configured (`aws configure` or `AWS_PROFILE` environment variable)
- An existing EC2 key pair in your AWS account

### File Structure

```
infrastructure/terraform/
├── providers.tf       AWS provider + version constraints
├── variables.tf       All configurable inputs
├── main.tf            EC2 instance resource
├── security_groups.tf Security group (SSH, HTTP, HTTPS, API)
├── outputs.tf         Public IP, DNS, instance ID, SSH command
└── terraform.tfvars.example
```

### Workflow

```bash
# 1. Copy and configure variables
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars: set key_pair_name and ssh_allowed_cidr

# 2. Initialize – downloads the AWS provider plugin
terraform init

# 3. Validate syntax
terraform validate

# 4. Format check
terraform fmt -check -recursive

# 5. Plan – preview what will be created (safe, no changes made)
terraform plan

# 6. Apply – creates AWS resources (INCURS CHARGES)
terraform apply

# 7. View outputs
terraform output

# 8. Destroy – removes all resources
terraform destroy
```

### Cost Awareness

| Resource | Notes |
|----------|-------|
| EC2 t3.micro | May qualify for Free Tier (750 hours/month first 12 months) |
| EBS gp3 20GB | ~$1.60/month outside Free Tier |
| Public IPv4 | $0.005/hour (~$3.60/month) since Feb 2024 |
| Data transfer | Charged for outbound traffic beyond Free Tier |

Always run `terraform destroy` when the instance is not needed to avoid ongoing charges.

---

## Ansible

### Prerequisites

- Ansible installed (`pip install ansible`)
- EC2 instance running (from Terraform apply)
- SSH private key accessible

### File Structure

```
infrastructure/ansible/
├── inventory/
│   ├── hosts.ini.example             → copy to hosts.ini and fill in EC2 IP
│   └── group_vars/
│       └── blogsphere.yml.example    → copy to blogsphere.yml (repo_url, secrets)
├── playbooks/
│   ├── site.yml                      Full setup (applies all roles)
│   ├── install_dependencies.yml      Roles: common, nodejs, nginx
│   ├── configure_nginx.yml           Role: nginx (config update)
│   ├── deploy_app.yml                Role: app (clone, build, PM2)
│   └── roles/
    ├── common/      base packages, apt maintenance, timezone
    ├── nodejs/      Node.js 20 LTS (NodeSource) + PM2
    ├── nginx/       Nginx install + reverse-proxy site config
    └── app/         app deployment, .env templating, PM2
        (roles live at playbooks/roles/; templates inside each role)
```

### Quick Start

```bash
# 1. Copy inventory and fill in EC2 public IP
cp infrastructure/ansible/inventory/hosts.ini.example infrastructure/ansible/inventory/hosts.ini

# 2. Copy group vars and set your real repo URL + secrets
cp infrastructure/ansible/inventory/group_vars/blogsphere.yml.example \
   infrastructure/ansible/inventory/group_vars/blogsphere.yml
#    then edit: repo_url, mongo_uri, jwt_secret

# 3. Test SSH connectivity
ansible -i infrastructure/ansible/inventory/hosts.ini blogsphere -m ping

# 3. Run the full site playbook
ansible-playbook -i infrastructure/ansible/inventory/hosts.ini \
  infrastructure/ansible/playbooks/site.yml

# 4. Update Nginx only
ansible-playbook -i infrastructure/ansible/inventory/hosts.ini \
  infrastructure/ansible/playbooks/configure_nginx.yml

# 5. Syntax check without connecting to a server
ansible-playbook --syntax-check -i infrastructure/ansible/inventory/hosts.ini.example \
  infrastructure/ansible/playbooks/site.yml
```

### Sensitive Variables

Sensitive values (`mongo_uri`, `jwt_secret`) should be stored in Ansible Vault:

```bash
# Create a vault file
ansible-vault create infrastructure/ansible/vars/secrets.yml
# Add:
#   mongo_uri: "mongodb+srv://..."
#   jwt_secret: "your-long-random-secret"

# Run playbook with vault
ansible-playbook -i inventory/hosts.ini playbooks/site.yml --ask-vault-pass
```

---

## Nginx

The `nginx.conf.j2` template configures Nginx to:

- Serve the React production build from `/opt/blogsphere/client/dist`
- Proxy `/api/` requests to Express on port 5000
- Handle SPA routing (`try_files $uri /index.html`)
- Apply security headers and gzip compression
- Cache static assets for 30 days

### HTTPS

The template includes commented HTTPS configuration. After pointing a domain at the server and obtaining a certificate via Certbot:

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

---

## GitHub Actions CI

The `.github/workflows/ci.yml` pipeline runs four parallel jobs:

| Job | What it does |
|-----|-------------|
| **frontend** | npm ci, lint, `npm run build` |
| **backend** | npm ci, `npm test` |
| **terraform** | `terraform init -backend=false`, `validate`, `fmt -check` |
| **ansible** | `pip install ansible`, `--syntax-check` on all playbooks |

A final `ci-complete` job reports a single pass/fail summary.

Deployment to AWS is **not** automated on push — it requires explicit execution of `deploy.sh` with valid credentials.
