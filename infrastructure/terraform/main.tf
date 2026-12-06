######################################################################
# BlogSphere – AWS EC2 Infrastructure
# 
# COST WARNING: Running this configuration will provision AWS resources
# that may incur charges (EC2, EBS storage, public IPv4, data transfer).
# A t3.micro instance may qualify for Free Tier on eligible accounts.
# Always run `terraform plan` and review the cost estimate before `apply`.
# Run `terraform destroy` to remove all resources when done.
######################################################################

resource "aws_instance" "blogsphere_server" {
  ami                    = var.ami_id
  instance_type          = var.instance_type
  key_name               = var.key_pair_name
  vpc_security_group_ids = [aws_security_group.blogsphere_sg.id]

  root_block_device {
    volume_size           = var.volume_size_gb
    volume_type           = "gp3"
    delete_on_termination = true
    encrypted             = true
  }

  user_data = <<-EOF
    #!/bin/bash
    # Basic bootstrap: install cloud utilities
    apt-get update -y
    apt-get install -y curl wget git unzip
  EOF

  tags = {
    Name        = "${var.app_name}-${var.environment}-server"
    Environment = var.environment
    Project     = var.app_name
    ManagedBy   = "Terraform"
  }

  lifecycle {
    # Prevent accidental destruction of a running server.
    # Remove this block before running `terraform destroy`.
    # prevent_destroy = true
  }
}
