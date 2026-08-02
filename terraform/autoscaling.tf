resource "aws_appautoscaling_target" "backend" {

  max_capacity = 5
  min_capacity = 2

  resource_id = "service/${aws_ecs_cluster.main.name}/${aws_ecs_service.backend.name}"

  scalable_dimension = "ecs:service:DesiredCount"

  service_namespace = "ecs"
}

#backend autoscaling policy

resource "aws_appautoscaling_policy" "backend_cpu" {

  name = "backend-cpu-policy"

  policy_type = "TargetTrackingScaling"

  resource_id = aws_appautoscaling_target.backend.resource_id

  scalable_dimension = aws_appautoscaling_target.backend.scalable_dimension

  service_namespace = aws_appautoscaling_target.backend.service_namespace

  target_tracking_scaling_policy_configuration {

    target_value = 70

    predefined_metric_specification {

      predefined_metric_type = "ECSServiceAverageCPUUtilization"
    }

    scale_in_cooldown = 60

    scale_out_cooldown = 60
  }
}

#frontend autoscaling target

resource "aws_appautoscaling_target" "frontend" {

  max_capacity = 5
  min_capacity = 2

  resource_id = "service/${aws_ecs_cluster.main.name}/${aws_ecs_service.frontend.name}"

  scalable_dimension = "ecs:service:DesiredCount"

  service_namespace = "ecs"
}

#frontend autoscaling policy

resource "aws_appautoscaling_policy" "frontend_cpu" {

  name = "frontend-cpu-policy"

  policy_type = "TargetTrackingScaling"

  resource_id = aws_appautoscaling_target.frontend.resource_id

  scalable_dimension = aws_appautoscaling_target.frontend.scalable_dimension

  service_namespace = aws_appautoscaling_target.frontend.service_namespace

  target_tracking_scaling_policy_configuration {

    target_value = 70

    predefined_metric_specification {

      predefined_metric_type = "ECSServiceAverageCPUUtilization"
    }

    scale_in_cooldown = 60

    scale_out_cooldown = 60
  }
}