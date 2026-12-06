terraform {
  required_version = ">= 1.6.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Optionally configure a remote backend for shared state.
  # backend "s3" {
  #   bucket         = "your-terraform-state-bucket"
  #   key            = "blogsphere/terraform.tfstate"
  #   region         = "us-east-1"
  #   dynamodb_table = "terraform-state-lock"
  #   encrypt        = true
  # }
}

provider "aws" {
  region = var.aws_region
  # Credentials are read from the environment or AWS CLI profile.
  # NEVER hardcode credentials here.
  # Recommended: use AWS_PROFILE or AWS_ACCESS_KEY_ID + AWS_SECRET_ACCESS_KEY env vars.
}
