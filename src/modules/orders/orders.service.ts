import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order } from '@/schemas/order.schema';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto/order.dto';

@Injectable()
export class OrdersService {
  constructor(@InjectModel(Order.name) private orderModel: Model<Order>) {}

  async create(userId: string, createOrderDto: CreateOrderDto) {
    const order = new this.orderModel({
      userId,
      ...createOrderDto,
    });
    return order.save();
  }

  async findAll(userId: string) {
    return this.orderModel.find({ userId }).exec();
  }

  async findById(id: string) {
    return this.orderModel.findById(id).exec();
  }

  async updateStatus(id: string, updateOrderStatusDto: UpdateOrderStatusDto) {
    return this.orderModel.findByIdAndUpdate(id, updateOrderStatusDto, { new: true }).exec();
  }

  async delete(id: string) {
    return this.orderModel.findByIdAndDelete(id).exec();
  }

  async getAllOrders() {
    return this.orderModel.find().exec();
  }
}
