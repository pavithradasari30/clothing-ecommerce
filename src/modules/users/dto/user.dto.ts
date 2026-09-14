import { IsString, IsEmail, IsPhoneNumber, IsOptional, IsNotEmpty, MinLength, MaxLength, IsEnum, IsDateString, IsMongoId, IsArray } from 'class-validator';
import { Gender, UserStatus } from '@/schemas';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsOptional()
  countryCode?: string;

  @IsString()
  @IsNotEmpty()
  mobileNumber: string;

  @IsString()
  @MinLength(8)
  @IsNotEmpty()
  password: string;

  @IsArray()
  @IsMongoId({ each: true })
  @IsOptional()
  roleIds?: string[];

  @IsString()
  @IsOptional()
  profileImage?: string;

  @IsEnum(Gender)
  @IsOptional()
  gender?: Gender;

  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;
}

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsString()
  @IsOptional()
  countryCode?: string;

  @IsString()
  @IsOptional()
  profileImage?: string;

  @IsEnum(Gender)
  @IsOptional()
  gender?: Gender;

  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @IsEnum(UserStatus)
  @IsOptional()
  status?: UserStatus;
}

export class UpdateUserStatusDto {
  @IsEnum(UserStatus)
  @IsNotEmpty()
  status: UserStatus;
}

export class AssignRoleToUserDto {
  @IsArray()
  @IsMongoId({ each: true })
  @IsNotEmpty()
  roleIds: string[];
}

export class UserResponseDto {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  countryCode: string;
  mobileNumber: string;
  roles: string[];
  profileImage: string;
  gender: Gender;
  dateOfBirth: Date;
  status: UserStatus;
  isEmailVerified: boolean;
  isMobileVerified: boolean;
  lastLoginAt: Date;
  loginAttempts: number;
  createdAt: Date;
  updatedAt: Date;
}

export class UserProfileDto extends UserResponseDto {}
