import { IsNotEmpty, IsString, IsOptional, Length, IsEnum } from 'class-validator';

enum Status {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED'
}

export class UpdateLocationDto {
  @IsString()
  @IsOptional()
  @Length(2, 100)
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;
  
  @IsString()
  @IsOptional()
  warehouse?: string;
  
  @IsString()
  @IsOptional()
  aisle?: string;
  
  @IsString()
  @IsOptional()
  shelf?: string;
  
  @IsString()
  @IsOptional()
  level?: string;

  @IsEnum(Status)
  @IsOptional()
  status?: Status;
}
