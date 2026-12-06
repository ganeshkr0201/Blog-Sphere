variable "aws_region" {
  description = "AWS region to deploy into"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Deployment environment (e.g. production, staging)"
  type        = string
  default     = "production"
}

variable "app_name" {
  description = "Application name used for resource naming and tagging"
  type        = string
  default     = "blogsphere"
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro" # stays within Free Tier limits where eligible
}

variable "ami_id" {
  description = "Amazon Machine Image ID (Ubuntu 22.04 LTS in us-east-1 as default)"
  type        = string
  default     = "ami-0c7217cdde317cfec" # Ubuntu 22.04 LTS us-east-1 (verify before use)
}

variable "key_pair_name" {
  description = "Name of the EC2 key pair to allow SSH access"
  type        = string
}

variable "ssh_allowed_cidr" {
  description = "CIDR block allowed to SSH into the instance (restrict to your IP)"
  type        = string
  default     = "0.0.0.0/0" # CHANGE THIS to your IP in production: e.g. "203.0.113.5/32"
}

variable "volume_size_gb" {
  description = "Root EBS volume size in GB"
  type        = number
  default     = 20
}
