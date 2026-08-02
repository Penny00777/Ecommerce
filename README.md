🚀 Lumina E-Commerce

A production-oriented full-stack e-commerce application built using Next.js, Express.js, PostgreSQL, Docker, Terraform, and AWS.

Project Highlights
Full-stack e-commerce application
Containerized using Docker and Docker Compose
Migrated database from SQLite to PostgreSQL
Infrastructure written using Terraform
Production-oriented AWS architecture
CI/CD pipeline designed using GitHub Actions
AWS Infrastructure

I first created and configured the AWS resources manually through the AWS Management Console to understand how each AWS service works and how they integrate.

After understanding the architecture, I recreated the same infrastructure using Terraform as Infrastructure as Code (IaC) practice.

The Terraform configuration includes:

VPC
Public & Private Subnets
Route Tables
Security Groups
IAM
Amazon ECR
Amazon ECS
Application Load Balancer (ALB)
Amazon RDS (PostgreSQL)

Note: Services such as ALB, ECS, and RDS incur ongoing AWS charges. Therefore, the complete Terraform infrastructure is included in this repository, but those resources are not kept continuously deployed.

Architecture

                    Internet
                        │
                Internet Gateway
                        │
                 Public Route Table
                        │
          ┌─────────────┴─────────────┐
          │                           │
   Public Subnet A             Public Subnet B
          │                           │
          └─────────────┬─────────────┘
                        │
          Application Load Balancer
                        │
                 Amazon ECS Service
                        │
          ┌─────────────┴─────────────┐
          │                           │
   Frontend Container         Backend Container
      (Next.js)             (Express + Prisma)
                        │
                        ▼
                Amazon RDS PostgreSQL



Docker Architecture
Browser
    │
    ▼
Frontend Container (Next.js)
    │
    ▼
Backend Container (Express.js)
    │
    ▼
PostgreSQL Container

Run locally:

docker compose up --build


Tech Stack

Frontend

Next.js
React
TypeScript
Tailwind CSS

Backend

Express.js
Prisma ORM
PostgreSQL
JWT Authentication

DevOps & Cloud

Docker
Docker Compose
Terraform
AWS
GitHub Actions
CI/CD Pipeline
Developer Push
        │
        ▼
GitHub Repository
        │
        ▼
GitHub Actions
        │
        ├── Install Dependencies
        ├── Build Frontend
        ├── Build Backend
        ├── Build Docker Images
        └── Ready for AWS Deployment