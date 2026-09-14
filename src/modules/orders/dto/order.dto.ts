import { IsString, IsNumber, IsArray, IsOptional, IsEnum } from 'class-validator';

export class CreateOrderDto {
  @IsArray()
  items: Array<{ productId: string; quantity: number; price: number }>;

  @IsNumber()
  totalAmount: number;

  @IsString()
  shippingAddress: string;

  @IsString()
  @IsOptional()
  paymentMethod: string;
}

export class UpdateOrderStatusDto {
  @IsEnum(['pending', 'processing', 'shipped', 'delivered', 'cancelled'])
  status: string;
}
