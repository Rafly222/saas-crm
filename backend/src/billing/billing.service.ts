import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SubscriptionPlan, SubscriptionStatus } from '@prisma/client';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { BillingWebhookDto } from './dto/billing-webhook.dto';

@Injectable()
export class BillingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  private getWebhookSecret(): string {
    return (
      this.configService.get<string>('BILLING_WEBHOOK_SECRET') ||
      'whsec_dev_saas_crm_secret'
    );
  }

  signPayload(payload: object): string {
    return crypto
      .createHmac('sha256', this.getWebhookSecret())
      .update(JSON.stringify(payload))
      .digest('hex');
  }

  async getSubscription(tenantId: string) {
    const subscription = await this.prisma.subscription.findUnique({
      where: { tenantId },
    });
    if (!subscription) {
      throw new NotFoundException('Subscription not found for this workspace');
    }
    return subscription;
  }

  async handleWebhook(dto: BillingWebhookDto, signature?: string) {
    const expected = this.signPayload(dto);
    if (!signature || signature !== expected) {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    const nextStatus =
      dto.event === 'invoice.payment_failed'
        ? SubscriptionStatus.PAST_DUE
        : dto.event === 'subscription.canceled'
          ? SubscriptionStatus.CANCELED
          : SubscriptionStatus.ACTIVE;

    const currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const [subscription] = await this.prisma.$transaction([
      this.prisma.subscription.upsert({
        where: { tenantId: dto.tenantId },
        update: {
          plan: dto.plan,
          status: nextStatus,
          externalCustomerId: dto.externalCustomerId,
          currentPeriodEnd,
        },
        create: {
          tenantId: dto.tenantId,
          plan: dto.plan,
          status: nextStatus,
          externalCustomerId: dto.externalCustomerId,
          currentPeriodEnd,
        },
      }),
      this.prisma.tenant.update({
        where: { id: dto.tenantId },
        data: { plan: dto.plan },
      }),
      this.prisma.activityLog.create({
        data: {
          tenantId: dto.tenantId,
          action: 'BILLING_WEBHOOK',
          description: `Processed ${dto.event}: plan set to ${dto.plan} (${nextStatus})`,
        },
      }),
    ]);

    return {
      received: true,
      event: dto.event,
      subscription,
    };
  }

  async simulateCheckout(
    tenantId: string,
    plan: SubscriptionPlan,
    actorId: string,
  ) {
    const payload: BillingWebhookDto = {
      event: 'invoice.paid',
      tenantId,
      plan,
      externalCustomerId: `cus_sim_${tenantId.slice(-6)}`,
    };
    const signature = this.signPayload(payload);
    const result = await this.handleWebhook(payload, signature);

    await this.prisma.activityLog.create({
      data: {
        tenantId,
        actorId,
        action: 'PLAN_UPGRADED',
        description: `Simulated checkout upgraded plan to ${plan}`,
      },
    });

    return {
      ...result,
      simulatedSignature: signature,
    };
  }
}
