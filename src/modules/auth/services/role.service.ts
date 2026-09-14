import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Role, RoleCode, RoleStatus } from '@/schemas';
import { CreateRoleDto, UpdateRoleDto, RoleResponseDto } from '../dto/role.dto';

@Injectable()
export class RoleService {
  constructor(@InjectModel(Role.name) private roleModel: Model<Role>) {}

  async createRole(createRoleDto: CreateRoleDto): Promise<RoleResponseDto> {
    // Check if role already exists
    const existingRole = await this.roleModel.findOne({ code: createRoleDto.code });
    if (existingRole) {
      throw new BadRequestException(`Role with code ${createRoleDto.code} already exists`);
    }

    const role = await this.roleModel.create(createRoleDto);
    return this.mapToResponseDto(role);
  }

  async getAllRoles(): Promise<RoleResponseDto[]> {
    const roles = await this.roleModel.find().exec();
    return roles.map(role => this.mapToResponseDto(role));
  }

  async getRoleById(roleId: string): Promise<RoleResponseDto> {
    if (!Types.ObjectId.isValid(roleId)) {
      throw new BadRequestException('Invalid role ID');
    }

    const role = await this.roleModel.findById(roleId).exec();
    if (!role) {
      throw new NotFoundException(`Role not found`);
    }

    return this.mapToResponseDto(role);
  }

  async getRoleByCode(code: RoleCode): Promise<RoleResponseDto> {
    const role = await this.roleModel.findOne({ code }).exec();
    if (!role) {
      throw new NotFoundException(`Role with code ${code} not found`);
    }

    return this.mapToResponseDto(role);
  }

  async updateRole(roleId: string, updateRoleDto: UpdateRoleDto): Promise<RoleResponseDto> {
    if (!Types.ObjectId.isValid(roleId)) {
      throw new BadRequestException('Invalid role ID');
    }

    const role = await this.roleModel.findByIdAndUpdate(
      roleId,
      { ...updateRoleDto, updatedAt: new Date() },
      { new: true },
    ).exec();

    if (!role) {
      throw new NotFoundException(`Role not found`);
    }

    return this.mapToResponseDto(role);
  }

  async deleteRole(roleId: string): Promise<void> {
    if (!Types.ObjectId.isValid(roleId)) {
      throw new BadRequestException('Invalid role ID');
    }

    const role = await this.roleModel.findById(roleId).exec();
    if (!role) {
      throw new NotFoundException(`Role not found`);
    }

    if (role.isSystemRole) {
      throw new BadRequestException('Cannot delete system role');
    }

    await this.roleModel.findByIdAndDelete(roleId).exec();
  }

  async getRolesByIds(roleIds: string[]): Promise<Role[]> {
    const validIds = roleIds.filter(id => Types.ObjectId.isValid(id));
    return this.roleModel.find({ _id: { $in: validIds } }).exec();
  }

  private mapToResponseDto(role: Role): RoleResponseDto {
    return {
      _id: role._id.toString(),
      code: role.code,
      name: role.name,
      description: role.description,
      isSystemRole: role.isSystemRole,
      status: role.status,
      createdAt: role.createdAt,
      updatedAt: role.updatedAt,
    };
  }
}
