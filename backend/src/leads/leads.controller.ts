import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { LeadStatus, Role } from '@prisma/client';
import { CurrentTenant, TenantContext } from '../auth/decorators/current-tenant.decorator';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantRbacGuard } from '../auth/guards/tenant-rbac.guard';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { LeadsService } from './leads.service';

@UseGuards(JwtAuthGuard, TenantRbacGuard)
@Controller('leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Get()
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES_REP, Role.VIEWER)
  findAll(
    @CurrentTenant() tenant: TenantContext,
    @Query('search') search?: string,
    @Query('status') status?: LeadStatus,
  ) {
    return this.leadsService.findAll(tenant.tenantId, search, status);
  }

  @Get(':id')
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES_REP, Role.VIEWER)
  findOne(@CurrentTenant() tenant: TenantContext, @Param('id') id: string) {
    return this.leadsService.findOne(tenant.tenantId, id);
  }

  @Post()
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES_REP)
  create(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateLeadDto,
  ) {
    return this.leadsService.create(tenant.tenantId, dto, user.userId);
  }

  @Patch(':id')
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES_REP)
  update(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateLeadDto,
  ) {
    return this.leadsService.update(tenant.tenantId, id, dto, user.userId);
  }

  @Delete(':id')
  @Roles(Role.OWNER, Role.ADMIN)
  remove(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.leadsService.remove(tenant.tenantId, id, user.userId);
  }
}
