import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDealDto } from './dto/create-deal.dto';
import { CreateStageDto } from './dto/create-stage.dto';
import { MoveDealDto } from './dto/move-deal.dto';

@Injectable()
export class PipelineService {
  constructor(private readonly prisma: PrismaService) {}

  async getBoard(tenantId: string) {
    return this.prisma.pipelineStage.findMany({
      where: { tenantId },
      orderBy: { position: 'asc' },
      include: {
        deals: {
          where: { tenantId },
          orderBy: { position: 'asc' },
          include: {
            owner: { select: { id: true, name: true, email: true } },
            lead: { select: { id: true, name: true, company: true } },
          },
        },
      },
    });
  }

  async createStage(tenantId: string, dto: CreateStageDto, actorId: string) {
    const count = await this.prisma.pipelineStage.count({
      where: { tenantId },
    });

    const stage = await this.prisma.pipelineStage.create({
      data: {
        tenantId,
        name: dto.name,
        position: dto.position ?? count,
        color: dto.color ?? '#06b6d4',
      },
    });

    await this.prisma.activityLog.create({
      data: {
        tenantId,
        actorId,
        action: 'STAGE_CREATED',
        description: `Added pipeline stage "${stage.name}"`,
      },
    });

    return stage;
  }

  async createDeal(tenantId: string, dto: CreateDealDto, actorId: string) {
    const stage = await this.prisma.pipelineStage.findFirst({
      where: { id: dto.stageId, tenantId },
    });
    if (!stage) {
      throw new NotFoundException('Pipeline stage not found in this workspace');
    }

    const dealCount = await this.prisma.deal.count({
      where: { tenantId, stageId: dto.stageId },
    });

    const deal = await this.prisma.deal.create({
      data: {
        tenantId,
        stageId: dto.stageId,
        leadId: dto.leadId,
        ownerId: actorId,
        title: dto.title,
        value: dto.value ?? 0,
        position: dealCount,
        expectedCloseDate: dto.expectedCloseDate
          ? new Date(dto.expectedCloseDate)
          : undefined,
      },
      include: {
        stage: { select: { id: true, name: true } },
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    await this.prisma.activityLog.create({
      data: {
        tenantId,
        actorId,
        dealId: deal.id,
        leadId: deal.leadId ?? undefined,
        action: 'DEAL_CREATED',
        description: `Created deal "${deal.title}" in stage "${stage.name}"`,
      },
    });

    return deal;
  }

  async moveDeal(
    tenantId: string,
    dealId: string,
    dto: MoveDealDto,
    actorId: string,
  ) {
    const deal = await this.prisma.deal.findFirst({
      where: { id: dealId, tenantId },
      include: { stage: { select: { name: true } } },
    });
    if (!deal) {
      throw new NotFoundException('Deal not found in this workspace');
    }

    const targetStage = await this.prisma.pipelineStage.findFirst({
      where: { id: dto.stageId, tenantId },
    });
    if (!targetStage) {
      throw new NotFoundException('Target stage not found in this workspace');
    }

    const updated = await this.prisma.deal.update({
      where: { id: dealId },
      data: {
        stageId: dto.stageId,
        position: dto.position ?? 0,
      },
      include: {
        stage: { select: { id: true, name: true } },
        owner: { select: { id: true, name: true, email: true } },
      },
    });

    await this.prisma.activityLog.create({
      data: {
        tenantId,
        actorId,
        dealId: updated.id,
        action: 'DEAL_MOVED',
        description: `Moved deal "${updated.title}" from "${deal.stage.name}" to "${targetStage.name}"`,
      },
    });

    return updated;
  }

  async removeDeal(tenantId: string, dealId: string, actorId: string) {
    const deal = await this.prisma.deal.findFirst({
      where: { id: dealId, tenantId },
    });
    if (!deal) {
      throw new NotFoundException('Deal not found in this workspace');
    }

    await this.prisma.deal.delete({ where: { id: dealId } });

    await this.prisma.activityLog.create({
      data: {
        tenantId,
        actorId,
        action: 'DEAL_DELETED',
        description: `Deleted deal "${deal.title}"`,
      },
    });

    return { deleted: true, id: dealId };
  }
}
