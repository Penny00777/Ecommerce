resource "aws_ecs_cluster" "main" {
  name = "ecommerce-cluster"

  tags = {
    Name = "ecommerce-cluster"
  }
}

#ECS log groups

resource "aws_cloudwatch_log_group" "frontend" {
  name              = "/ecs/frontend"
  retention_in_days = 30
}

resource "aws_cloudwatch_log_group" "backend" {
  name              = "/ecs/backend"
  retention_in_days = 30
}

#Backend task definition

resource "aws_ecs_task_definition" "backend" {

  family                   = "backend"

  network_mode             = "awsvpc"

  requires_compatibilities = ["FARGATE"]

  cpu    = 512
  memory = 1024

  execution_role_arn = aws_iam_role.ecs_execution_role.arn
  task_role_arn      = aws_iam_role.ecs_task_role.arn

  container_definitions = jsonencode([
    {
      name  = "backend"

      image = "<ACCOUNT_ID>.dkr.ecr.${var.aws_region}.amazonaws.com/backend:latest"

      essential = true

      portMappings = [
        {
          containerPort = 5000
          hostPort      = 5000
        }
      ]

      logConfiguration = {
        logDriver = "awslogs"

        options = {
          awslogs-group         = aws_cloudwatch_log_group.backend.name
          awslogs-region        = var.aws_region
          awslogs-stream-prefix = "backend"
        }
      }
    }
  ])
}

#Frontend task definition

resource "aws_ecs_task_definition" "frontend" {

  family                   = "frontend"

  network_mode             = "awsvpc"

  requires_compatibilities = ["FARGATE"]

  cpu    = 512
  memory = 1024

  execution_role_arn = aws_iam_role.ecs_execution_role.arn
  task_role_arn      = aws_iam_role.ecs_task_role.arn

  container_definitions = jsonencode([
    {
      name  = "frontend"

      image = "<ACCOUNT_ID>.dkr.ecr.${var.aws_region}.amazonaws.com/frontend:latest"

      essential = true

      portMappings = [
        {
          containerPort = 3000
          hostPort      = 3000
        }
      ]

      logConfiguration = {
        logDriver = "awslogs"

        options = {
          awslogs-group         = aws_cloudwatch_log_group.frontend.name
          awslogs-region        = var.aws_region
          awslogs-stream-prefix = "frontend"
        }
      }
    }
  ])
}

#Backend ECS Service

resource "aws_ecs_service" "backend" {

  name            = "backend"

  cluster         = aws_ecs_cluster.main.id

  task_definition = aws_ecs_task_definition.backend.arn

  desired_count = 2

  launch_type = "FARGATE"

  network_configuration {

    assign_public_ip = false

    subnets = [
      aws_subnet.private_subnet_1.id,
      aws_subnet.private_subnet_2.id
    ]

    security_groups = [
      aws_security_group.ecs_sg.id
    ]
  }

  load_balancer {

    target_group_arn = aws_lb_target_group.backend_tg.arn

    container_name = "backend"

    container_port = 5000
  }

  depends_on = [
    aws_lb_listener.http
  ]
}

#frontend ECS service

resource "aws_ecs_service" "frontend" {

  name = "frontend"

  cluster = aws_ecs_cluster.main.id

  task_definition = aws_ecs_task_definition.frontend.arn

  desired_count = 2

  launch_type = "FARGATE"

  network_configuration {

    assign_public_ip = false

    subnets = [
      aws_subnet.private_subnet_1.id,
      aws_subnet.private_subnet_2.id
    ]

    security_groups = [
      aws_security_group.ecs_sg.id
    ]
  }
}