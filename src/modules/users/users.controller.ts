import { Controller, Post, Get, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { AddressService } from './services/address.service';
import { CreateUserDto, UpdateUserDto, UpdateUserStatusDto, UserResponseDto, AssignRoleToUserDto } from './dto/user.dto';
import { CreateAddressDto, UpdateAddressDto, AddressResponseDto } from './dto/address.dto';

@Controller('users')
export class UsersController {
  constructor(
    private usersService: UsersService,
    private addressService: AddressService,
  ) {}

  // User CRUD endpoints
  @Post()
  async createUser(@Body() createUserDto: CreateUserDto): Promise<UserResponseDto> {
    return this.usersService.createUser(createUserDto);
  }

  @Get()
  async getAllUsers(): Promise<UserResponseDto[]> {
    return this.usersService.findAll();
  }

  @Get(':userId')
  async getUserById(@Param('userId') userId: string): Promise<UserResponseDto> {
    return this.usersService.getUserById(userId);
  }

  @Put(':userId')
  async updateUser(
    @Param('userId') userId: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.updateUser(userId, updateUserDto);
  }

  @Put(':userId/status')
  async updateUserStatus(
    @Param('userId') userId: string,
    @Body() updateStatusDto: UpdateUserStatusDto,
  ): Promise<UserResponseDto> {
    return this.usersService.updateUserStatus(userId, updateStatusDto);
  }

  @Put(':userId/roles')
  async assignRolesToUser(
    @Param('userId') userId: string,
    @Body() assignRoleDto: AssignRoleToUserDto,
  ): Promise<UserResponseDto> {
    return this.usersService.assignRolesToUser(userId, assignRoleDto);
  }

  @Delete(':userId')
  async deleteUser(@Param('userId') userId: string): Promise<void> {
    return this.usersService.deleteUser(userId);
  }

  // Address endpoints
  @Post(':userId/addresses')
  async createAddress(
    @Param('userId') userId: string,
    @Body() createAddressDto: CreateAddressDto,
  ): Promise<AddressResponseDto> {
    return this.addressService.createAddress(userId, createAddressDto);
  }

  @Get(':userId/addresses')
  async getAllAddresses(@Param('userId') userId: string): Promise<AddressResponseDto[]> {
    return this.addressService.getAllAddresses(userId);
  }

  @Get(':userId/addresses/:addressId')
  async getAddressById(
    @Param('userId') userId: string,
    @Param('addressId') addressId: string,
  ): Promise<AddressResponseDto> {
    return this.addressService.getAddressById(addressId, userId);
  }

  @Put(':userId/addresses/:addressId')
  async updateAddress(
    @Param('userId') userId: string,
    @Param('addressId') addressId: string,
    @Body() updateAddressDto: UpdateAddressDto,
  ): Promise<AddressResponseDto> {
    return this.addressService.updateAddress(addressId, userId, updateAddressDto);
  }

  @Delete(':userId/addresses/:addressId')
  async deleteAddress(
    @Param('userId') userId: string,
    @Param('addressId') addressId: string,
  ): Promise<void> {
    return this.addressService.deleteAddress(addressId, userId);
  }

  @Get(':userId/addresses/default')
  async getDefaultAddress(@Param('userId') userId: string): Promise<AddressResponseDto | null> {
    return this.addressService.getDefaultAddress(userId);
  }

  @Put(':userId/addresses/:addressId/set-default')
  async setDefaultAddress(
    @Param('userId') userId: string,
    @Param('addressId') addressId: string,
  ): Promise<AddressResponseDto> {
    return this.addressService.setDefaultAddress(addressId, userId);
  }
}
