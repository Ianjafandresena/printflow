import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Permission } from './entities/permission.entity.js';
import { RolePermission } from './entities/role-permission.entity.js';
import { Role } from './entities/role.entity.js';
import { PermissionsGuard } from './permissions.guard.js';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Role, Permission, RolePermission])],
  providers: [PermissionsGuard],
  exports: [TypeOrmModule, PermissionsGuard],
})
export class RbacModule {}
