#!/usr/bin/env bash
##############################################################################
# BlogSphere – Infrastructure & Application Deployment Script
#
# Usage:
#   ./scripts/deploy.sh           # Initialize, plan, and prompt to apply
#   ./scripts/deploy.sh --apply   # Apply immediately (CI use)
#   ./scripts/deploy.sh --ansible # Run only Ansible (server already exists)
#
# Prerequisites:
#   - terraform installed and in PATH
#   - ansible installed and in PATH
#   - AWS credentials configured (profile or environment variables)
#   - infrastructure/terraform/terraform.tfvars created from .tfvars.example
#   - infrastructure/ansible/inventory/hosts.ini created from hosts.ini.example
##############################################################################

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TF_DIR="$SCRIPT_DIR/../terraform"
ANSIBLE_DIR="$SCRIPT_DIR/../ansible"
INVENTORY="$ANSIBLE_DIR/inventory/hosts.ini"

RED='\033[0;31m'; YELLOW='\033[1;33m'; GREEN='\033[0;32m'; NC='\033[0m'

info()    { echo -e "${GREEN}[INFO]${NC} $*"; }
warn()    { echo -e "${YELLOW}[WARN]${NC} $*"; }
error()   { echo -e "${RED}[ERROR]${NC} $*" >&2; }
confirm() {
  read -r -p "$1 [y/N] " response
  [[ "${response,,}" == "y" ]]
}

APPLY_FLAG=false
ANSIBLE_ONLY=false

for arg in "$@"; do
  case $arg in
    --apply)       APPLY_FLAG=true ;;
    --ansible)     ANSIBLE_ONLY=true ;;
    *) warn "Unknown argument: $arg" ;;
  esac
done

########################################
# Terraform section
########################################
if ! $ANSIBLE_ONLY; then
  info "── Terraform ─────────────────────────────"

  if [ ! -f "$TF_DIR/terraform.tfvars" ]; then
    error "terraform.tfvars not found. Copy terraform.tfvars.example and fill in your values."
    exit 1
  fi

  info "Initializing Terraform..."
  terraform -chdir="$TF_DIR" init

  info "Validating configuration..."
  terraform -chdir="$TF_DIR" validate

  info "Generating execution plan..."
  terraform -chdir="$TF_DIR" plan -out=tfplan

  if ! $APPLY_FLAG; then
    echo ""
    warn "⚠️  AWS resources incur charges. Review the plan above carefully."
    if ! confirm "Apply this plan and provision infrastructure?"; then
      info "Aborted. No infrastructure was provisioned."
      exit 0
    fi
  fi

  info "Applying Terraform plan..."
  terraform -chdir="$TF_DIR" apply tfplan

  PUBLIC_IP=$(terraform -chdir="$TF_DIR" output -raw public_ip 2>/dev/null || echo "")
  info "EC2 Public IP: $PUBLIC_IP"

  if [ -n "$PUBLIC_IP" ] && [ -f "$INVENTORY" ]; then
    warn "Update inventory/hosts.ini with the new IP: $PUBLIC_IP"
  fi

  info "Waiting 60 seconds for server to initialize..."
  sleep 60
fi

########################################
# Ansible section
########################################
if [ -f "$INVENTORY" ]; then
  info "── Ansible ───────────────────────────────"

  GVARS="$ANSIBLE_DIR/inventory/group_vars/blogsphere.yml"
  if [ ! -f "$GVARS" ]; then
    error "Group vars not found at $GVARS"
    error "Create it with: cp $ANSIBLE_DIR/inventory/group_vars/blogsphere.yml.example $GVARS"
    error "Set repo_url, mongo_uri, and jwt_secret in that file."
    exit 1
  fi

  info "Checking SSH connectivity..."
  ansible -i "$INVENTORY" blogsphere -m ping

  info "Running site.yml playbook..."
  ansible-playbook -i "$INVENTORY" "$ANSIBLE_DIR/playbooks/site.yml" --diff

  info "✅ Deployment complete!"
else
  warn "Ansible inventory not found at $INVENTORY"
  warn "Create it from $ANSIBLE_DIR/inventory/hosts.ini.example, then re-run."
fi

