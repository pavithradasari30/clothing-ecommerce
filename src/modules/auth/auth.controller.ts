import { Controller, Post, Body, Get, Param, Put, Delete, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RoleService } from './services/role.service';
import { PermissionService } from './services/permission.service';
import { LoginDto, RegisterDto, AuthResponseDto } from './dto/auth.dto';
import { CreateRoleDto, UpdateRoleDto, RoleResponseDto } from './dto/role.dto';
import { CreatePermissionDto, UpdatePermissionDto, AssignPermissionToRoleDto, PermissionResponseDto } from './dto/permission.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private roleService: RoleService,
    private permissionService: PermissionService,
  ) {}

  // Authentication endpoints
  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(registerDto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(loginDto);
  }

  // Role endpoints
  @Post('roles')
  async createRole(@Body() createRoleDto: CreateRoleDto): Promise<RoleResponseDto> {
    return this.roleService.createRole(createRoleDto);
  }

  @Get('roles')
  async getAllRoles(): Promise<RoleResponseDto[]> {
    return this.roleService.getAllRoles();
  }

  @Get('roles/:roleId')
  async getRoleById(@Param('roleId') roleId: string): Promise<RoleResponseDto> {
    return this.roleService.getRoleById(roleId);
  }

  @Put('roles/:roleId')
  async updateRole(
    @Param('roleId') roleId: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<RoleResponseDto> {
    return this.roleService.updateRole(roleId, updateRoleDto);
  }

  @Delete('roles/:roleId')
  async deleteRole(@Param('roleId') roleId: string): Promise<void> {
    return this.roleService.deleteRole(roleId);
  }

  // Permission endpoints
  @Post('permissions')
  async createPermission(@Body() createPermissionDto: CreatePermissionDto): Promise<PermissionResponseDto> {
    return this.permissionService.createPermission(createPermissionDto);
  }

  @Get('permissions')
  async getAllPermissions(): Promise<PermissionResponseDto[]> {
    return this.permissionService.getAllPermissions();
  }

  @Get('permissions/:permissionId')
  async getPermissionById(@Param('permissionId') permissionId: string): Promise<PermissionResponseDto> {
    return this.permissionService.getPermissionById(permissionId);
  }

  @Put('permissions/:permissionId')
  async updatePermission(
    @Param('permissionId') permissionId: string,
    @Body() updatePermissionDto: UpdatePermissionDto,
  ): Promise<PermissionResponseDto> {
    return this.permissionService.updatePermission(permissionId, updatePermissionDto);
  }

  @Delete('permissions/:permissionId')
  async deletePermission(@Param('permissionId') permissionId: string): Promise<void> {
    return this.permissionService.deletePermission(permissionId);
  }

  // Role-Permission mapping endpoints
  @Post('roles/:roleId/permissions')
  async assignPermissionsToRole(
    @Param('roleId') roleId: string,
    @Body() assignDto: AssignPermissionToRoleDto,
  ): Promise<void> {
    return this.permissionService.assignPermissionsToRole({
      ...assignDto,
      roleId,
    });
  }

  @Get('roles/:roleId/permissions')
  async getRolePermissions(@Param('roleId') roleId: string) {
    return this.permissionService.getPermissionsByRoleId(roleId);
  }
}
