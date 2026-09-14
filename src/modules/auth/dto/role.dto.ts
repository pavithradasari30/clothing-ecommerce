import { IsString, IsEnum, IsOptional, IsNotEmpty } from 'class-validator';
import { RoleCode, RoleStatus } from '@/schemas';

export class CreateRoleDto {
  @IsEnum(RoleCode)
  @IsNotEmpty()
  code: RoleCode;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(RoleStatus)
  @IsOptional()
  status?: RoleStatus;
}

export class UpdateRoleDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(RoleStatus)
  @IsOptional()
  status?: RoleStatus;
}

export class RoleResponseDto {
  _id: string;
  code: RoleCode;
  name: string;
  description: string;
  isSystemRole: boolean;
  status: RoleStatus;
  createdAt: Date;
  updatedAt: Date;
}
