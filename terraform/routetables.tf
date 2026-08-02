resource "aws_internet_gateway" "igw_main"{
    vpc_id= aws_vpc.vpc_main.id
    tags={
        Name= "igw_main"
    }
}
resource aws_route_table "public_rt"{
    vpc_id= aws_vpc.vpc_main.id
    route{
        cidr_block = "0.0.0.0/0"
        gateway_id = aws_internet_gateway.igw_main.id
    }
    tags={
        Name="public_rt"
    }
}
resource "aws_route_table" "private_rt"{
    vpc_id= aws_vpc.vpc_main.id
    route{
        cidr_block = "0.0.0.0/0"
        nat_gateway_id = aws_nat_gateway.nat_gw_1.id
    }
    tags={
        Name="private_rt"
    }
}
res