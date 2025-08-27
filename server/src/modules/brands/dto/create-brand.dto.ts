import { IsNotEmpty, IsString, IsOptional, Length, IsEnum } from 'class-validator';

enum Status {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED'
}

export class CreateBrandDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 100)
  name: string;

  @IsEnum(Status)
  @IsOptional()
  status?: Status = Status.ACTIVE;
}
