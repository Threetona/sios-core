import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateRoleDto {
  @IsString()
  name: string;
  @IsString()
  @IsOptional()
  description?: string;
  @IsString()
  @IsOptional()
  category?: string;
  @IsBoolean()
  isActive?: boolean;
  @IsArray()
  @IsOptional()
  permissions?: string[]; // ganti dari permissionIds ke permissions
}
