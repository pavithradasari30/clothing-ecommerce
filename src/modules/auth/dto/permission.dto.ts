import { IsString, IsEnum, IsOptional, IsNotEmpty, IsArray, IsMongoId } from 'class-validator';
import { PermissionCode, PermissionStatus, PermissionModule } from '@/schemas';

export class CreatePermissionDto {
  @IsEnum(PermissionModule)
  @IsNotEmpty()
  module: PermissionModule;

  @IsEnum(PermissionCode)
  @IsNotEmpty()
  code: PermissionCode;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(PermissionStatus)
  @IsOptional()
  status?: PermissionStatus;
}

export class UpdatePermissionDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(PermissionStatus)
  @IsOptional()
  status?: PermissionStatus;
}

export class AssignPermissionToRoleDto {
  @IsMongoId()
  @IsNotEmpty()
  roleId: string;

  @IsArray()
  @IsMongoId({ each: true })
  @IsNotEmpty()
  permissionIds: string[];
}

export class PermissionResponseDto {
  _id: string;
  module: PermissionModule;
  code: PermissionCode;
  name: string;
  description: string;
  status: PermissionStatus;
  createdAt: Date;
  updatedAt: Date;
}
