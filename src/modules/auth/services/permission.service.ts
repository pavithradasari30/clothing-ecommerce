import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Permission, PermissionCode, RolePermission } from '@/schemas';
import { CreatePermissionDto, UpdatePermissionDto, AssignPermissionToRoleDto, PermissionResponseDto } from '../dto/permission.dto';

@Injectable()
export class PermissionService {
  constructor(
    @InjectModel(Permission.name) private permissionModel: Model<Permission>,
    @InjectModel(RolePermission.name) private rolePermissionModel: Model<RolePermission>,
  ) {}

  async createPermission(createPermissionDto: CreatePermissionDto): Promise<PermissionResponseDto> {
    // Check if permission already exists
    const existingPermission = await this.permissionModel.findOne({ code: createPermissionDto.code });
    if (existingPermission) {
      throw new BadRequestException(`Permission with code ${createPermissionDto.code} already exists`);
    }

    const permission = await this.permissionModel.create(createPermissionDto);
    return this.mapToResponseDto(permission);
  }

  async getAllPermissions(): Promise<PermissionResponseDto[]> {
    const permissions = await this.permissionModel.find().exec();
    return permissions.map(permission => this.mapToResponseDto(permission));
  }

  async getPermissionById(permissionId: string): Promise<PermissionResponseDto> {
    if (!Types.ObjectId.isValid(permissionId)) {
      throw new BadRequestException('Invalid permission ID');
    }

    const permission = await this.permissionModel.findById(permissionId).exec();
    if (!permission) {
      throw new NotFoundException(`Permission not found`);
    }

    return this.mapToResponseDto(permission);
  }

  async updatePermission(permissionId: string, updatePermissionDto: UpdatePermissionDto): Promise<PermissionResponseDto> {
    if (!Types.ObjectId.isValid(permissionId)) {
      throw new BadRequestException('Invalid permission ID');
    }

    const permission = await this.permissionModel.findByIdAndUpdate(
      permissionId,
      { ...updatePermissionDto, updatedAt: new Date() },
      { new: true },
    ).exec();

    if (!permission) {
      throw new NotFoundException(`Permission not found`);
    }

    return this.mapToResponseDto(permission);
  }

  async deletePermission(permissionId: string): Promise<void> {
    if (!Types.ObjectId.isValid(permissionId)) {
      throw new BadRequestException('Invalid permission ID');
    }

    const permission = await this.permissionModel.findById(permissionId).exec();
    if (!permission) {
      throw new NotFoundException(`Permission not found`);
    }

    // Delete associated role-permission mappings
    await this.rolePermissionModel.deleteMany({ permissionId }).exec();

    // Delete the permission
    await this.permissionModel.findByIdAndDelete(permissionId).exec();
  }

  async getPermissionsByModule(module: string): Promise<PermissionResponseDto[]> {
    const permissions = await this.permissionModel.find({ module }).exec();
    return permissions.map(permission => this.mapToResponseDto(permission));
  }

  async getPermissionsByIds(permissionIds: string[]): Promise<Permission[]> {
    const validIds = permissionIds.filter(id => Types.ObjectId.isValid(id));
    return this.permissionModel.find({ _id: { $in: validIds } }).exec();
  }

  async assignPermissionsToRole(assignDto: AssignPermissionToRoleDto): Promise<void> {
    const { roleId, permissionIds } = assignDto;

    if (!Types.ObjectId.isValid(roleId)) {
      throw new BadRequestException('Invalid role ID');
    }

    // Delete existing role-permission mappings
    await this.rolePermissionModel.deleteMany({ roleId }).exec();

    // Create new role-permission mappings
    const validPermissionIds = permissionIds.filter(id => Types.ObjectId.isValid(id));
    const rolePermissions = validPermissionIds.map(permissionId => ({
      roleId: new Types.ObjectId(roleId),
      permissionId: new Types.ObjectId(permissionId),
    }));

    if (rolePermissions.length > 0) {
      await this.rolePermissionModel.insertMany(rolePermissions);
    }
  }

  async getPermissionsByRoleId(roleId: string): Promise<Permission[]> {
    if (!Types.ObjectId.isValid(roleId)) {
      throw new BadRequestException('Invalid role ID');
    }

    const rolePermissions = await this.rolePermissionModel
      .find({ roleId: new Types.ObjectId(roleId) })
      .populate('permissionId')
      .exec();

    return rolePermissions.map(rp => rp.permissionId as any);
  }

  async getPermissionCodesForUser(permissionIds: Types.ObjectId[]): Promise<PermissionCode[]> {
    const permissions = await this.permissionModel.find({ _id: { $in: permissionIds } }).exec();
    return permissions.map(p => p.code);
  }

  private mapToResponseDto(permission: Permission): PermissionResponseDto {
    return {
      _id: permission._id.toString(),
      module: permission.module,
      code: permission.code,
      name: permission.name,
      description: permission.description,
      status: permission.status,
      createdAt: permission.createdAt,
      updatedAt: permission.updatedAt,
    };
  }
}
