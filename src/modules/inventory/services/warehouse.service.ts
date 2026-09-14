import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Warehouse, WarehouseStatus } from '@/schemas';
import { CreateWarehouseDto, UpdateWarehouseDto, WarehouseResponseDto } from '../dto/warehouse.dto';

@Injectable()
export class WarehouseService {
  constructor(@InjectModel(Warehouse.name) private warehouseModel: Model<Warehouse>) {}

  async createWarehouse(dto: CreateWarehouseDto, userId: string): Promise<WarehouseResponseDto> {
    // Check for duplicate code
    const existing = await this.warehouseModel.findOne({ code: dto.code });
    if (existing) {
      throw new BadRequestException(`Warehouse with code ${dto.code} already exists`);
    }

    const warehouse = await this.warehouseModel.create({
      ...dto,
      createdBy: userId,
      updatedBy: userId,
    });

    return this.mapToResponseDto(warehouse);
  }

  async getAllWarehouses(
    skip: number = 0,
    limit: number = 10,
    status?: WarehouseStatus,
  ): Promise<{ data: WarehouseResponseDto[]; total: number }> {
    const filter = status ? { status } : {};

    const [data, total] = await Promise.all([
      this.warehouseModel.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }).exec(),
      this.warehouseModel.countDocuments(filter),
    ]);

    return {
      data: data.map((w) => this.mapToResponseDto(w)),
      total,
    };
  }

  async getWarehouseById(id: string): Promise<WarehouseResponseDto> {
    const warehouse = await this.warehouseModel.findById(id);
    if (!warehouse) {
      throw new NotFoundException(`Warehouse ${id} not found`);
    }
    return this.mapToResponseDto(warehouse);
  }

  async getWarehouseByCode(code: string): Promise<WarehouseResponseDto> {
    const warehouse = await this.warehouseModel.findOne({ code });
    if (!warehouse) {
      throw new NotFoundException(`Warehouse with code ${code} not found`);
    }
    return this.mapToResponseDto(warehouse);
  }

  async getWarehousesByCity(city: string): Promise<WarehouseResponseDto[]> {
    const warehouses = await this.warehouseModel.find({ city, status: WarehouseStatus.ACTIVE });
    return warehouses.map((w) => this.mapToResponseDto(w));
  }

  async getWarehousesByState(state: string): Promise<WarehouseResponseDto[]> {
    const warehouses = await this.warehouseModel.find({ state, status: WarehouseStatus.ACTIVE });
    return warehouses.map((w) => this.mapToResponseDto(w));
  }

  async getActiveWarehouses(): Promise<WarehouseResponseDto[]> {
    const warehouses = await this.warehouseModel.find({ status: WarehouseStatus.ACTIVE });
    return warehouses.map((w) => this.mapToResponseDto(w));
  }

  async updateWarehouse(id: string, dto: UpdateWarehouseDto, userId: string): Promise<WarehouseResponseDto> {
    const warehouse = await this.warehouseModel.findById(id);
    if (!warehouse) {
      throw new NotFoundException(`Warehouse ${id} not found`);
    }

    // Check for code uniqueness if code is being updated
    if (dto.code && dto.code !== warehouse.code) {
      const existing = await this.warehouseModel.findOne({ code: dto.code });
      if (existing) {
        throw new BadRequestException(`Warehouse with code ${dto.code} already exists`);
      }
    }

    const updated = await this.warehouseModel.findByIdAndUpdate(
      id,
      { ...dto, updatedBy: userId, updatedAt: new Date() },
      { new: true },
    );

    return this.mapToResponseDto(updated);
  }

  async deleteWarehouse(id: string): Promise<{ message: string }> {
    const warehouse = await this.warehouseModel.findByIdAndDelete(id);
    if (!warehouse) {
      throw new NotFoundException(`Warehouse ${id} not found`);
    }
    return { message: `Warehouse ${warehouse.name} deleted successfully` };
  }

  async getWarehouseCount(): Promise<number> {
    return this.warehouseModel.countDocuments();
  }

  private mapToResponseDto(warehouse: Warehouse): WarehouseResponseDto {
    return {
      _id: warehouse._id.toString(),
      name: warehouse.name,
      code: warehouse.code,
      description: warehouse.description,
      addressLine1: warehouse.addressLine1,
      addressLine2: warehouse.addressLine2,
      city: warehouse.city,
      state: warehouse.state,
      country: warehouse.country,
      postalCode: warehouse.postalCode,
      contactName: warehouse.contactName,
      contactNumber: warehouse.contactNumber,
      status: warehouse.status,
      createdAt: warehouse.createdAt,
      updatedAt: warehouse.updatedAt,
    };
  }
}
