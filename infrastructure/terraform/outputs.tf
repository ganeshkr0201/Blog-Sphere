output "instance_id" {
  description = "EC2 instance ID"
  value       = aws_instance.blogsphere_server.id
}

output "public_ip" {
  description = "Public IPv4 address of the BlogSphere server"
  value       = aws_instance.blogsphere_server.public_ip
}

output "public_dns" {
  description = "Public DNS name of the BlogSphere server"
  value       = aws_instance.blogsphere_server.public_dns
}

output "ssh_command" {
  description = "SSH command to connect to the server"
  value       = "ssh -i ~/.ssh/${var.key_pair_name}.pem ubuntu@${aws_instance.blogsphere_server.public_ip}"
}
