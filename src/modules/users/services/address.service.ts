import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { UserAddress } from '@/schemas';
import { CreateAddressDto, UpdateAddressDto, AddressResponseDto } from '../dto/address.dto';

@Injectable()
export class AddressService {
  constructor(
    @InjectModel(UserAddress.name) private userAddressModel: Model<UserAddress>,
  ) {}

  async createAddress(userId: string, createAddressDto: CreateAddressDto): Promise<AddressResponseDto> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    // If setting as default, unset other default addresses
    if (createAddressDto.isDefault) {
      await this.userAddressModel.updateMany(
        { userId: new Types.ObjectId(userId) },
        { isDefault: false },
      ).exec();
    }

    const address = await this.userAddressModel.create({
      ...createAddressDto,
      userId: new Types.ObjectId(userId),
    });

    return this.mapToResponseDto(address);
  }

  async getAllAddresses(userId: string): Promise<AddressResponseDto[]> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const addresses = await this.userAddressModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ isDefault: -1, createdAt: -1 })
      .exec();

    return addresses.map(address => this.mapToResponseDto(address));
  }

  async getAddressById(addressId: string, userId: string): Promise<AddressResponseDto> {
    if (!Types.ObjectId.isValid(addressId) || !Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid address or user ID');
    }

    const address = await this.userAddressModel
      .findOne({
        _id: new Types.ObjectId(addressId),
        userId: new Types.ObjectId(userId),
      })
      .exec();

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return this.mapToResponseDto(address);
  }

  async updateAddress(addressId: string, userId: string, updateAddressDto: UpdateAddressDto): Promise<AddressResponseDto> {
    if (!Types.ObjectId.isValid(addressId) || !Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid address or user ID');
    }

    // If setting as default, unset other default addresses
    if (updateAddressDto.isDefault) {
      await this.userAddressModel.updateMany(
        { userId: new Types.ObjectId(userId), _id: { $ne: new Types.ObjectId(addressId) } },
        { isDefault: false },
      ).exec();
    }

    const address = await this.userAddressModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(addressId),
          userId: new Types.ObjectId(userId),
        },
        { ...updateAddressDto, updatedAt: new Date() },
        { new: true },
      )
      .exec();

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return this.mapToResponseDto(address);
  }

  async deleteAddress(addressId: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(addressId) || !Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid address or user ID');
    }

    const address = await this.userAddressModel
      .findOneAndDelete({
        _id: new Types.ObjectId(addressId),
        userId: new Types.ObjectId(userId),
      })
      .exec();

    if (!address) {
      throw new NotFoundException('Address not found');
    }
  }

  async getDefaultAddress(userId: string): Promise<AddressResponseDto | null> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const address = await this.userAddressModel
      .findOne({
        userId: new Types.ObjectId(userId),
        isDefault: true,
      })
      .exec();

    return address ? this.mapToResponseDto(address) : null;
  }

  async setDefaultAddress(addressId: string, userId: string): Promise<AddressResponseDto> {
    if (!Types.ObjectId.isValid(addressId) || !Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid address or user ID');
    }

    // Unset other default addresses
    await this.userAddressModel.updateMany(
      { userId: new Types.ObjectId(userId) },
      { isDefault: false },
    ).exec();

    // Set this address as default
    const address = await this.userAddressModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(addressId),
          userId: new Types.ObjectId(userId),
        },
        { isDefault: true, updatedAt: new Date() },
        { new: true },
      )
      .exec();

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return this.mapToResponseDto(address);
  }

  private mapToResponseDto(address: UserAddress): AddressResponseDto {
    return {
      _id: address._id.toString(),
      userId: address.userId.toString(),
      addressType: address.addressType,
      fullName: address.fullName,
      mobileNumber: address.mobileNumber,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2,
      landmark: address.landmark,
      city: address.city,
      state: address.state,
      country: address.country,
      postalCode: address.postalCode,
      isDefault: address.isDefault,
      createdAt: address.createdAt,
      updatedAt: address.updatedAt,
    };
  }
}
