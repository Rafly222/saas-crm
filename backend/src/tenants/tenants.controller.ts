import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentTenant, TenantContext } from '../auth/decorators/current-tenant.decorator';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantRbacGuard } from '../auth/guards/tenant-rbac.guard';
import { InviteMemberDto } from './dto/invite-member.dto';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';
import { TenantsService } from './tenants.service';

@UseGuards(JwtAuthGuard, TenantRbacGuard)
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get('current')
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES_REP, Role.VIEWER)
  getTenant(@CurrentTenant() tenant: TenantContext) {
    return this.tenantsService.getTenant(tenant.tenantId);
  }

  @Patch('current')
  @Roles(Role.OWNER, Role.ADMIN)
  updateTenant(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateTenantDto,
  ) {
    return this.tenantsService.updateTenant(tenant.tenantId, dto, user.userId);
  }

  @Get('members')
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES_REP, Role.VIEWER)
  listMembers(@CurrentTenant() tenant: TenantContext) {
    return this.tenantsService.listMembers(tenant.tenantId);
  }

  @Post('members/invite')
  @Roles(Role.OWNER, Role.ADMIN)
  inviteMember(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: InviteMemberDto,
  ) {
    return this.tenantsService.inviteMember(
      tenant.tenantId,
      dto,
      user.userId,
      tenant.role,
    );
  }

  @Patch('members/:id/role')
  @Roles(Role.OWNER, Role.ADMIN)
  updateMemberRole(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') memberId: string,
    @Body() dto: UpdateMemberRoleDto,
  ) {
    return this.tenantsService.updateMemberRole(
      tenant.tenantId,
      memberId,
      dto,
      user.userId,
      tenant.role,
    );
  }

  @Delete('members/:id')
  @Roles(Role.OWNER, Role.ADMIN)
  removeMember(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') memberId: string,
  ) {
    return this.tenantsService.removeMember(
      tenant.tenantId,
      memberId,
      user.userId,
    );
  }
}
