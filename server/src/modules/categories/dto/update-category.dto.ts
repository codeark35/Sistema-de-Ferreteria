import { IsNotEmpty, IsString, IsOptional, Length, IsEnum } from 'class-validator';

enum Status {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED'
}

export class UpdateCategoryDto {
  @IsString()
  @IsOptional()
  @Length(2, 100)
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;
  
  @IsString()
  @IsOptional()
  parentId?: string;

  @IsEnum(Status)
  @IsOptional()
  status?: Status;
}
