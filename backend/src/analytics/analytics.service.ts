import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from './cache.service';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  private cacheKey(tenantId: string) {
    return `analytics:overview:${tenantId}`;
  }

  async getOverview(tenantId: string) {
    const key = this.cacheKey(tenantId);
    const cached = this.cache.get<Record<string, unknown>>(key);
    if (cached) {
      return { ...cached, cacheHit: true };
    }

    const [stages, leads, recentActivities] = await Promise.all([
      this.prisma.pipelineStage.findMany({
        where: { tenantId },
        orderBy: { position: 'asc' },
        include: {
          deals: { where: { tenantId }, select: { id: true, value: true } },
        },
      }),
      this.prisma.lead.findMany({
        where: { tenantId },
        select: { status: true, estimatedValue: true },
      }),
      this.prisma.activityLog.findMany({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { actor: { select: { name: true, email: true } } },
      }),
    ]);

    const pipelineByStage = stages.map((stage) => ({
      stageId: stage.id,
      name: stage.name,
      color: stage.color,
      dealCount: stage.deals.length,
      totalValue: stage.deals.reduce((sum, d) => sum + d.value, 0),
    }));

    const totalDeals = pipelineByStage.reduce((s, st) => s + st.dealCount, 0);
    const totalPipelineValue = pipelineByStage.reduce(
      (s, st) => s + st.totalValue,
      0,
    );

    const wonStage = pipelineByStage.find((st) =>
      st.name.toLowerCase().includes('won'),
    );
    const wonDeals = wonStage?.dealCount ?? 0;
    const winRate =
      totalDeals > 0 ? Math.round((wonDeals / totalDeals) * 100) : 0;

    const leadsByStatus = leads.reduce<Record<string, number>>((acc, lead) => {
      acc[lead.status] = (acc[lead.status] || 0) + 1;
      return acc;
    }, {});

    const payload = {
      kpis: {
        totalPipelineValue,
        totalDeals,
        wonDeals,
        winRate,
        totalLeads: leads.length,
      },
      pipelineByStage,
      leadsByStatus,
      recentActivities,
      generatedAt: new Date().toISOString(),
      cacheHit: false,
    };

    this.cache.set(key, payload, 30);
    return payload;
  }

  invalidateCache(tenantId: string) {
    this.cache.delete(this.cacheKey(tenantId));
    return { invalidated: true, tenantId };
  }
}
