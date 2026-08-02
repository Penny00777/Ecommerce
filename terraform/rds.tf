# DB Subnet Group
resource "aws_db_subnet_group" "db_subnet_group" {
  name = "ecommerce-db-subnet-group"

  subnet_ids = [
    aws_subnet.private_subnet_1.id,
    aws_subnet.private_subnet_2.id
  ]

  tags = {
    Name = "DB-Subnet-Group"
  }
}

# PostgreSQL Database
resource "aws_db_instance" "postgres" {
  identifier = "ecommerce-db"

  engine         = "postgres"
  engine_version = "16"

  instance_class = "db.t3.micro"

  allocated_storage = 20
  storage_type      = "gp3"

  db_name  = "ecommerce"
  username = var.db_username
  password = var.db_password

  db_subnet_group_name   = aws_db_subnet_group.db_subnet_group.name
  vpc_security_group_ids = [aws_security_group.rds_sg.id]

  publicly_accessible = false

  skip_final_snapshot = true
  deletion_protection = false

  tags = {
    Name = "PostgreSQL-RDS"
  }
}