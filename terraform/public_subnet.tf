resource "aws_subnet" "public_subnet_1" {
  vpc_id            = aws_vpc.vpc_main.id
  cidr_block        = var.public_subnet_1_cidr
  availability_zone = var.availability_zone_1
  tags = {
    Name = "public_subnet_1"
  }
}
resource "aws_subnet" "public_subnet_2" {
  vpc_id            = aws_vpc.vpc_main.id
  cidr_block        = var.public_subnet_2_cidr
  availability_zone = var.availability_zone_2
  tags = {
    Name = "public_subnet_2"
  }
}