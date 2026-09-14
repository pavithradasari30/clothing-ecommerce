import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { AddressService } from './services/address.service';
import { User, UserSchema, UserAddress, UserAddressSchema, UserSession, UserSessionSchema, UserOTP, UserOTPSchema } from '@/schemas';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: UserAddress.name, schema: UserAddressSchema },
      { name: UserSession.name, schema: UserSessionSchema },
      { name: UserOTP.name, schema: UserOTPSchema },
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersService, AddressService],
  exports: [UsersService, AddressService],
})
export class UsersModule {}
