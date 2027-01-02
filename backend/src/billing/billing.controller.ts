import {
  Body,
  Controller,
  Get,
  Headers,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Role, SubscriptionPlan } from '@prisma/client';
import { CurrentTenant, TenantContext } from '../auth/decorators/current-tenant.decorator';
import { AuthenticatedUser, CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { TenantRbacGuard } from '../auth/guards/tenant-rbac.guard';
import { BillingService } from './billing.service';
import { BillingWebhookDto } from './dto/billing-webhook.dto';

@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @UseGuards(JwtAuthGuard, TenantRbacGuard)
  @Roles(Role.OWNER)
  @Get('subscription')
  getSubscription(@CurrentTenant() tenant: TenantContext) {
    return this.billingService.getSubscription(tenant.tenantId);
  }

  @UseGuards(JwtAuthGuard, TenantRbacGuard)
  @Roles(Role.OWNER)
  @Post('checkout-simulate')
  simulateCheckout(
    @CurrentTenant() tenant: TenantContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body('plan') plan: SubscriptionPlan,
  ) {
    return this.billingService.simulateCheckout(
      tenant.tenantId,
      plan || SubscriptionPlan.PRO,
      user.userId,
    );
  }

  @Post('webhook')
  handleWebhook(
    @Body() dto: BillingWebhookDto,
    @Headers('x-webhook-signature') signature?: string,
  ) {
    return this.billingService.handleWebhook(dto, signature);
  }
}
