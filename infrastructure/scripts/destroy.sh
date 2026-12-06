#!/usr/bin/env bash
##############################################################################
# BlogSphere – Infrastructure Destruction Script
#
# ⚠️  WARNING: This permanently destroys all provisioned AWS resources.
# This is irreversible. All data on the EC2 instance will be lost.
##############################################################################

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
TF_DIR="$SCRIPT_DIR/../terraform"

RED='\033[0;31m'; YELLOW='\033[1;33m'; GREEN='\033[0;32m'; NC='\033[0m'

info()    { echo -e "${GREEN}[INFO]${NC} $*"; }
warn()    { echo -e "${YELLOW}[WARN]${NC} $*"; }
error()   { echo -e "${RED}[ERROR]${NC} $*" >&2; }

echo ""
echo -e "${RED}╔══════════════════════════════════════════════╗${NC}"
echo -e "${RED}║  ⚠️   INFRASTRUCTURE DESTRUCTION WARNING  ⚠️  ║${NC}"
echo -e "${RED}╚══════════════════════════════════════════════╝${NC}"
echo ""
warn "This will PERMANENTLY destroy all AWS resources:"
warn "  • EC2 instance and EBS storage"
warn "  • Security groups"
warn "  • All data on the server"
echo ""
warn "This action is IRREVERSIBLE. Make sure you have:"
warn "  1. Backed up any important data"
warn "  2. Noted all configuration values you need"
echo ""

read -r -p "Type 'destroy blogsphere' to confirm: " confirmation
if [ "$confirmation" != "destroy blogsphere" ]; then
  info "Destruction cancelled. No resources were modified."
  exit 0
fi

echo ""
info "Generating destroy plan..."
terraform -chdir="$TF_DIR" plan -destroy -out=destroy-plan

echo ""
warn "Review the destroy plan above."
read -r -p "Proceed with destruction? [y/N] " final_confirm
if [[ "${final_confirm,,}" != "y" ]]; then
  info "Destruction cancelled."
  exit 0
fi

info "Destroying infrastructure..."
terraform -chdir="$TF_DIR" apply destroy-plan

info "✅ Infrastructure destroyed successfully."
info "Remember to clean up:"
info "  • MongoDB Atlas cluster (if used)"
info "  • Any S3 buckets or other manually created resources"
info "  • Terraform state files if stored remotely"
