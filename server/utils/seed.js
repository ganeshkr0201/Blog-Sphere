/**
 * Seed script – populates realistic demo data
 * Usage: npm run seed
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Blog from '../models/Blog.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/blogsphere';

const users = [
  {
    name: 'Alice Chen',
    email: 'alice@blogsphere.dev',
    password: 'password123',
    bio: 'Full-stack developer and open-source enthusiast.',
    avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=alice',
  },
  {
    name: 'Marcus Rivera',
    email: 'marcus@blogsphere.dev',
    password: 'password123',
    bio: 'DevOps engineer passionate about cloud infrastructure and automation.',
    avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=marcus',
  },
  {
    name: 'Priya Nair',
    email: 'priya@blogsphere.dev',
    password: 'password123',
    bio: 'UX designer with a love for typography and motion design.',
    avatar: 'https://api.dicebear.com/8.x/avataaars/svg?seed=priya',
  },
];

const blogData = (authorId) => [
  {
    title: 'Getting Started with the MERN Stack in 2024',
    description: 'A comprehensive guide to building full-stack applications with MongoDB, Express, React, and Node.js.',
    content: `# Getting Started with the MERN Stack

The MERN stack remains one of the most popular choices for building modern web applications. This guide walks you through setting up your first MERN project from scratch.

## What is MERN?

**MERN** stands for:
- **M**ongoDB – flexible NoSQL database
- **E**xpress.js – minimal Node.js web framework
- **R**eact – declarative UI library
- **N**ode.js – JavaScript runtime for the server

## Setting Up Your Environment

Before we start, ensure you have Node.js (v18+) and MongoDB installed.

\`\`\`bash
node --version  # should be 18 or higher
mongod --version
\`\`\`

## Creating the Backend

\`\`\`bash
mkdir my-app && cd my-app
mkdir server && cd server
npm init -y
npm install express mongoose dotenv cors
\`\`\`

## Creating a Basic Express Server

\`\`\`javascript
import express from 'express';
import mongoose from 'mongoose';

const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(5000, () => console.log('Server running on port 5000'));
\`\`\`

## Wrapping Up

The MERN stack gives you a consistent JavaScript experience across the entire application. With a solid foundation in place, you can start building out your models, routes, and React frontend.

Happy coding! 🚀`,
    coverImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80',
    category: 'Programming',
    tags: ['MERN', 'JavaScript', 'MongoDB', 'React'],
    status: 'published',
    author: authorId,
    views: 342,
  },
  {
    title: 'Infrastructure as Code with Terraform: A Practical Guide',
    description: 'Learn how to provision cloud infrastructure on AWS using Terraform – from zero to production.',
    content: `# Infrastructure as Code with Terraform

Terraform has changed the way teams manage cloud infrastructure. Instead of clicking through the AWS console, you define your infrastructure in code, version it with Git, and deploy it reliably every time.

## Why Terraform?

- **Declarative** – describe what you want, not how to get there
- **Multi-cloud** – AWS, GCP, Azure, and more
- **State management** – tracks what has been deployed
- **Idempotent** – run the same plan multiple times safely

## Core Concepts

### Providers
\`\`\`hcl
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = var.aws_region
}
\`\`\`

### Resources
\`\`\`hcl
resource "aws_instance" "web" {
  ami           = var.ami_id
  instance_type = var.instance_type

  tags = {
    Name        = "\${var.app_name}-server"
    Environment = var.environment
  }
}
\`\`\`

## Workflow

1. \`terraform init\` – initialize the working directory
2. \`terraform validate\` – check configuration syntax
3. \`terraform plan\` – preview what will change
4. \`terraform apply\` – create or update resources
5. \`terraform destroy\` – tear everything down

## Best Practices

- Store state remotely (S3 + DynamoDB)
- Use modules for reusable components
- Never hardcode credentials
- Always run \`plan\` before \`apply\`

Terraform transforms infrastructure from a manual, error-prone process into a reliable, reviewable workflow.`,
    coverImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&q=80',
    category: 'Technology',
    tags: ['Terraform', 'AWS', 'DevOps', 'IaC'],
    status: 'published',
    author: authorId,
    views: 198,
  },
  {
    title: 'Design Systems: Building Consistent UI at Scale',
    description: 'How to create and maintain a design system that keeps your product cohesive as it grows.',
    content: `# Design Systems: Building Consistent UI at Scale

A design system is more than a component library. It is a shared language between designers and developers that ensures consistency, speed, and quality across a product.

## What Makes a Good Design System?

A great design system includes:
- **Design tokens** – colors, typography, spacing, shadows
- **Core components** – buttons, inputs, cards, modals
- **Patterns** – forms, navigation, error states
- **Documentation** – usage guidelines and examples

## Defining Your Tokens

\`\`\`css
:root {
  --color-primary: #4F46E5;
  --color-secondary: #7C3AED;
  --color-background: #F8FAFC;
  --color-surface: #FFFFFF;
  --color-text: #0F172A;
  --color-muted: #64748B;

  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
}
\`\`\`

## Building Components with Tailwind

\`\`\`jsx
const Button = ({ children, variant = 'primary', ...props }) => {
  const base = 'inline-flex items-center px-4 py-2 rounded-lg font-medium transition-colors';
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
    secondary: 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50',
    ghost: 'text-indigo-600 hover:bg-indigo-50',
  };

  return (
    <button className={\`\${base} \${variants[variant]}\`} {...props}>
      {children}
    </button>
  );
};
\`\`\`

## Conclusion

Investing in a design system pays dividends as your product and team grow. Start small, document everything, and iterate.`,
    coverImage: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80',
    category: 'Design',
    tags: ['Design System', 'UI', 'Tailwind CSS', 'React'],
    status: 'published',
    author: authorId,
    views: 276,
  },
  {
    title: 'My Draft: Notes on Next.js 15',
    description: 'Personal notes while exploring the new features in Next.js 15.',
    content: `# Draft Notes – Next.js 15

Still exploring the new features...

## Highlights
- Partial pre-rendering is now stable
- React 19 support
- Improved turbopack performance

More to come.`,
    coverImage: '',
    category: 'Programming',
    tags: ['Next.js', 'React'],
    status: 'draft',
    author: authorId,
    views: 0,
  },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing data
  await User.deleteMany({});
  await Blog.deleteMany({});
  console.log('🗑️  Cleared existing data');

  // Create users (passwords hashed by pre-save hook)
  const createdUsers = await User.create(users);
  console.log(`👤 Created ${createdUsers.length} users`);

  // Create blogs for each user
  let blogCount = 0;
  for (const user of createdUsers) {
    const blogs = blogData(user._id);
    await Blog.create(blogs);
    blogCount += blogs.length;
  }
  console.log(`📝 Created ${blogCount} blogs`);

  console.log('\n🌱 Seed complete!');
  console.log('Demo credentials:');
  users.forEach((u) => console.log(`  ${u.email} / ${u.password}`));

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
