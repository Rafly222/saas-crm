import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentTenant, TenantContext } from '../auth/decorators/current-tenant.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantRbacGuard } from '../auth/guards/tenant-rbac.guard';
import { AnalyticsService } from './analytics.service';

@UseGuards(JwtAuthGuard, TenantRbacGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES_REP, Role.VIEWER)
  getOverview(@CurrentTenant() tenant: TenantContext) {
    return this.analyticsService.getOverview(tenant.tenantId);
  }

  @Post('invalidate-cache')
  @Roles(Role.OWNER, Role.ADMIN)
  invalidateCache(@CurrentTenant() tenant: TenantContext) {
    return this.analyticsService.invalidateCache(tenant.tenantId);
  }
}
