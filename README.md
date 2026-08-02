#  Lumina E-Commerce

A production-oriented full-stack e-commerce application built using **Next.js, Express.js, PostgreSQL, Docker, Terraform, and AWS**.

---

##  Project Highlights

- **Full-Stack Architecture**: Modern frontend built with Next.js & Tailwind CSS, powered by an Express.js & Prisma backend.
- **Containerized Deployment**: Fully containerized using Docker and Docker Compose for local development and cloud production.
- **Database Migration**: Seamlessly migrated from SQLite to PostgreSQL with Prisma ORM.
- **Infrastructure as Code (IaC)**: Complete AWS cloud infrastructure provisioned using Terraform.
- **Production-Oriented AWS Cloud**: Multi-AZ VPC architecture with ALB, ECS Fargate, and Amazon RDS PostgreSQL.
- **Automated CI/CD**: Automated build, test, and containerization workflow via GitHub Actions.

---

## System & Infrastructure Architecture

<p align="center">
  <img src="docs/images/architecture.png" alt="AWS and Docker Architecture Diagram" width="100%">
</p>

---

##  AWS Infrastructure Details

I first created and configured the AWS resources manually through the AWS Management Console to understand service integration and networking. After validating the design, I codified the complete infrastructure using **Terraform**.

### Provisioned Terraform Resources

- **VPC**: `10.0.0.0/16` custom VPC
- **Subnets**: Public & Private subnets across multiple Availability Zones
- **Networking**: Internet Gateway, NAT Gateway, Public & Private Route Tables
- **Security & Access**: Security Groups and IAM Roles/Policies
- **Container Registry & Management**: Amazon ECR & Amazon ECS (Fargate)
- **Load Balancing**: Application Load Balancer (ALB)
- **Database**: Multi-AZ Amazon RDS (PostgreSQL)

> **Note:** Services such as ALB, ECS, and RDS incur ongoing AWS charges. Therefore, the complete Terraform configuration is included in the `terraform/` directory, but resources are destroyed after testing to optimize cloud costs.

---

## ▶️ Run Locally

Run the entire application stack (Frontend, Backend, PostgreSQL) locally using Docker Compose:

```bash
docker compose up --build
```

- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000`
- **PostgreSQL**: `localhost:5432`

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router, Turbopack)
- **UI Components**: React 19, Tailwind CSS v4, Lucide Icons, Framer Motion
- **State & Data Fetching**: Zustand, TanStack React Query, Axios

### Backend
- **Runtime & Server**: Node.js, Express.js (TypeScript)
- **ORM & Database**: Prisma ORM, PostgreSQL
- **Security & Auth**: JWT, bcryptjs, CORS, Helmet

### DevOps & Cloud
- **Containers**: Docker, Docker Compose
- **Infrastructure as Code**: Terraform
- **Cloud Provider**: AWS (VPC, ECS, ALB, RDS, ECR, IAM, IGW)
- **CI/CD**: GitHub Actions

---

## 🔄 CI/CD Pipeline Workflow

```
Developer Push (main/master)
        │
        ▼
GitHub Repository
        │
        ▼
GitHub Actions CI
        │
        ├── 1. Setup Node.js & Install Dependencies
        ├── 2. Generate Prisma Client
        ├── 3. Build Backend (npm run build:backend)
        ├── 4. Build Frontend (npm run build:frontend)
        ├── 5. Validate Terraform (terraform validate)
        └── 6. Build Docker Images
```