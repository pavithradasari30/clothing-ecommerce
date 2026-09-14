import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtStrategy } from './strategies/jwt.strategy';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { AuthService } from './auth.service';
import { RoleService } from './services/role.service';
import { PermissionService } from './services/permission.service';
import { Role, RoleSchema, Permission, PermissionSchema, RolePermission, RolePermissionSchema, UserSession, UserSessionSchema } from '@/schemas';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET || 'secret',
        signOptions: {
          expiresIn: process.env.JWT_EXPIRATION || '7d',
        },
      }),
    }),
    MongooseModule.forFeature([
      { name: Role.name, schema: RoleSchema },
      { name: Permission.name, schema: PermissionSchema },
      { name: RolePermission.name, schema: RolePermissionSchema },
      { name: UserSession.name, schema: UserSessionSchema },
    ]),
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, RoleService, PermissionService],
  exports: [AuthService, PassportModule, RoleService, PermissionService],
})
export class AuthModule {}
