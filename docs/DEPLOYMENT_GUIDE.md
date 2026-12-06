# BlogSphere – Deployment Guide

## Local Development

```bash
# 1. Backend
cd server && cp .env.example .env  # fill in MONGO_URI and JWT_SECRET
npm install && npm run dev

# 2. Frontend (new terminal)
cd client && npm install && npm run dev
```

Frontend runs at http://localhost:5173, backend at http://localhost:5000.

---

## Production Deployment to AWS

### Prerequisites Checklist

- [ ] AWS account with programmatic access
- [ ] AWS CLI installed and configured
- [ ] Terraform 1.6+ installed
- [ ] Ansible installed
- [ ] An EC2 key pair created in the target region
- [ ] MongoDB Atlas cluster (or other accessible MongoDB instance)

### Step 1 – Configure Terraform

```bash
cd infrastructure/terraform
cp terraform.tfvars.example terraform.tfvars
```

Edit `terraform.tfvars`:
- Set `key_pair_name` to your EC2 key pair name
- Set `ssh_allowed_cidr` to your IP: `curl https://checkip.amazonaws.com`

### Step 2 – Provision Infrastructure

```bash
terraform init
terraform plan     # review before applying
terraform apply    # note the public_ip from output
```

### Step 3 – Configure Ansible Inventory

```bash
cd infrastructure/ansible
cp inventory/hosts.ini.example inventory/hosts.ini
# Replace PUBLIC_IP_FROM_TERRAFORM with the actual IP
```

### Step 4 – Set Up Secrets

Create `infrastructure/ansible/vars/secrets.yml` via Ansible Vault:

```bash
ansible-vault create infrastructure/ansible/vars/secrets.yml
```

Add:
```yaml
mongo_uri: "mongodb+srv://user:pass@cluster.mongodb.net/blogsphere"
jwt_secret: "your-very-long-random-jwt-secret-string"
```

Include in `deploy_app.yml` with `vars_files: - ../vars/secrets.yml`.

### Step 5 – Deploy Application

```bash
ansible-playbook -i infrastructure/ansible/inventory/hosts.ini \
  infrastructure/ansible/playbooks/site.yml \
  --ask-vault-pass
```

### Step 6 – Verify

```bash
# Health check
curl http://YOUR_PUBLIC_IP/api/health

# Browse the app
open http://YOUR_PUBLIC_IP
```

### Optional: HTTPS with Certbot

Point a domain at the EC2 public IP, then:

```bash
ssh ubuntu@YOUR_PUBLIC_IP
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

Certbot will modify your Nginx config and add auto-renewal.

---

## Teardown

```bash
cd infrastructure/scripts
./destroy.sh
```

Follow the prompts. All AWS resources will be removed.

---

## Updating the Application

After pushing new code to GitHub:

```bash
ansible-playbook -i infrastructure/ansible/inventory/hosts.ini \
  infrastructure/ansible/playbooks/deploy_app.yml \
  --ask-vault-pass
```

The playbook is idempotent — it pulls the latest code, rebuilds the frontend, and restarts PM2.
