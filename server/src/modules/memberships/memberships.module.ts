import { Module } from '@nestjs/common';
import { MembershipsController } from './memberships.controller';
import { MembershipsService } from './memberships.service';
import { MembershipAdminController } from './membership-admin.controller';
import { MembershipAdminService } from './membership-admin.service';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [MembershipsController, MembershipAdminController],
  providers: [MembershipsService, MembershipAdminService],
  exports: [MembershipsService, MembershipAdminService],
})
export class MembershipsModule {}