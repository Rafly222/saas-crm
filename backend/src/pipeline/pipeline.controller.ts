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
import { CreateDealDto } from './dto/create-deal.dto';
import { CreateStageDto } from './dto/create-stage.dto';
import { MoveDealDto } from './dto/move-deal.dto';
import { PipelineService } from './pipeline.service';

@UseGuards(JwtAuthGuard, TenantRbacGuard)
@Controller('pipeline')
export class PipelineController {
  constructor(private readonly pipelineService: PipelineService) {}

  @Get('board')
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES_REP, Role.VIEWER)
  getBoard(@CurrentTenant() tenant: TenantContext) {
    return this.pipelineService.getBoard(tenant.tenantId);
  }

  @Post('stages')
  @Roles(Role.OWNER, Role.ADMIN)
  createStage(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateStageDto,
  ) {
    return this.pipelineService.createStage(tenant.tenantId, dto, user.userId);
  }

  @Post('deals')
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES_REP)
  createDeal(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateDealDto,
  ) {
    return this.pipelineService.createDeal(tenant.tenantId, dto, user.userId);
  }

  @Patch('deals/:id/move')
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES_REP)
  moveDeal(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') dealId: string,
    @Body() dto: MoveDealDto,
  ) {
    return this.pipelineService.moveDeal(
      tenant.tenantId,
      dealId,
      dto,
      user.userId,
    );
  }

  @Delete('deals/:id')
  @Roles(Role.OWNER, Role.ADMIN)
  removeDeal(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') dealId: string,
  ) {
    return this.pipelineService.removeDeal(tenant.tenantId, dealId, user.userId);
  }
}
