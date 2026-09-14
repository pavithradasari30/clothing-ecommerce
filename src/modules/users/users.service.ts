import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserStatus } from '@/schemas';
import { CreateUserDto, UpdateUserDto, UpdateUserStatusDto, UserResponseDto, AssignRoleToUserDto } from './dto/user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async create(userData: { email: string; password: string; firstName: string; lastName: string }) {
    const createdUser = new this.userModel(userData);
    return createdUser.save();
  }

  async createUser(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    // Check if email exists
    const existingEmailUser = await this.userModel.findOne({ email: createUserDto.email.toLowerCase() }).exec();
    if (existingEmailUser) {
      throw new ConflictException('Email already exists');
    }

    // Check if mobile number exists
    const existingMobileUser = await this.userModel.findOne({ mobileNumber: createUserDto.mobileNumber }).exec();
    if (existingMobileUser) {
      throw new ConflictException('Mobile number already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    // Create user
    const user = await this.userModel.create({
      ...createUserDto,
      email: createUserDto.email.toLowerCase(),
      password: hashedPassword,
      roles: createUserDto.roleIds ? createUserDto.roleIds.map(id => new Types.ObjectId(id)) : [],
      status: UserStatus.ACTIVE,
    });

    return this.mapToResponseDto(user);
  }

  async findByEmail(email: string) {
    return this.userModel.findOne({ email: email.toLowerCase() }).populate('roles').exec();
  }

  async findById(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid user ID');
    }
    return this.userModel.findById(id).populate('roles').exec();
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.userModel.find().populate('roles').exec();
    return users.map(user => this.mapToResponseDto(user));
  }

  async getUserById(userId: string): Promise<UserResponseDto> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const user = await this.userModel.findById(userId).populate('roles').exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.mapToResponseDto(user);
  }

  async updateUser(userId: string, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const user = await this.userModel
      .findByIdAndUpdate(
        userId,
        { ...updateUserDto, updatedAt: new Date() },
        { new: true },
      )
      .populate('roles')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.mapToResponseDto(user);
  }

  async updateUserStatus(userId: string, updateStatusDto: UpdateUserStatusDto): Promise<UserResponseDto> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const user = await this.userModel
      .findByIdAndUpdate(
        userId,
        { status: updateStatusDto.status, updatedAt: new Date() },
        { new: true },
      )
      .populate('roles')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.mapToResponseDto(user);
  }

  async assignRolesToUser(userId: string, assignRoleDto: AssignRoleToUserDto): Promise<UserResponseDto> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const user = await this.userModel
      .findByIdAndUpdate(
        userId,
        {
          roles: assignRoleDto.roleIds.map(id => new Types.ObjectId(id)),
          updatedAt: new Date(),
        },
        { new: true },
      )
      .populate('roles')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.mapToResponseDto(user);
  }

  async update(id: string, updateData: any) {
    return this.userModel.findByIdAndUpdate(id, updateData, { new: true }).exec();
  }

  async delete(id: string) {
    return this.userModel.findByIdAndDelete(id).exec();
  }

  async deleteUser(userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const user = await this.userModel.findByIdAndDelete(userId).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
  }

  async incrementLoginAttempts(userId: string): Promise<void> {
    await this.userModel
      .findByIdAndUpdate(
        userId,
        { $inc: { loginAttempts: 1 }, updatedAt: new Date() },
        { new: true },
      )
      .exec();
  }

  async resetLoginAttempts(userId: string): Promise<void> {
    await this.userModel
      .findByIdAndUpdate(
        userId,
        { loginAttempts: 0, lastLoginAt: new Date(), updatedAt: new Date() },
        { new: true },
      )
      .exec();
  }

  async blockUserIfTooManyAttempts(userId: string, maxAttempts: number = 5): Promise<void> {
    const user = await this.userModel.findById(userId).exec();
    if (user && user.loginAttempts >= maxAttempts) {
      await this.userModel
        .findByIdAndUpdate(
          userId,
          { status: UserStatus.BLOCKED, updatedAt: new Date() },
          { new: true },
        )
        .exec();
    }
  }

  async verifyEmail(userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    await this.userModel
      .findByIdAndUpdate(
        userId,
        { isEmailVerified: true, updatedAt: new Date() },
        { new: true },
      )
      .exec();
  }

  async verifyMobile(userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    await this.userModel
      .findByIdAndUpdate(
        userId,
        { isMobileVerified: true, updatedAt: new Date() },
        { new: true },
      )
      .exec();
  }

  private mapToResponseDto(user: User): UserResponseDto {
    return {
      _id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      countryCode: user.countryCode,
      mobileNumber: user.mobileNumber,
      roles: user.roles.map(role => role.toString()),
      profileImage: user.profileImage,
      gender: user.gender,
      dateOfBirth: user.dateOfBirth,
      status: user.status,
      isEmailVerified: user.isEmailVerified,
      isMobileVerified: user.isMobileVerified,
      lastLoginAt: user.lastLoginAt,
      loginAttempts: user.loginAttempts,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}

