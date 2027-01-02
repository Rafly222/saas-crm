import { Injectable, NotFoundException } from '@nestjs/common';
import { LeadStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';

@Injectable()
export class LeadsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, search?: string, status?: LeadStatus) {
    const where: Prisma.LeadWhereInput = { tenantId };

    if (status) {
      where.status = status;
    }

    if (search && search.trim()) {
      where.OR = [
        { name: { contains: search.trim(), mode: 'insensitive' } },
        { company: { contains: search.trim(), mode: 'insensitive' } },
        { email: { contains: search.trim(), mode: 'insensitive' } },
      ];
    }

    return this.prisma.lead.findMany({
      where,
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const lead = await this.prisma.lead.findFirst({
      where: { id, tenantId },
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        deals: true,
        activities: { orderBy: { createdAt: 'desc' }, take: 20 },
      },
    });
    if (!lead) {
      throw new NotFoundException('Lead not found in this workspace');
    }
    return lead;
  }

  async create(tenantId: string, dto: CreateLeadDto, actorId: string) {
    const lead = await this.prisma.lead.create({
      data: {
        tenantId,
        name: dto.name,
        email: dto.email,
        phone: dto.phone,
        company: dto.company,
        status: dto.status ?? LeadStatus.NEW,
        estimatedValue: dto.estimatedValue ?? 0,
        source: dto.source,
        assignedToId: dto.assignedToId ?? actorId,
      },
    });

    await this.prisma.activityLog.create({
      data: {
        tenantId,
        actorId,
        leadId: lead.id,
        action: 'LEAD_CREATED',
        description: `Created lead "${lead.name}"`,
      },
    });

    return lead;
  }

  async update(
    tenantId: string,
    id: string,
    dto: UpdateLeadDto,
    actorId: string,
  ) {
    await this.findOne(tenantId, id);

    const updated = await this.prisma.lead.update({
      where: { id },
      data: dto,
    });

    await this.prisma.activityLog.create({
      data: {
        tenantId,
        actorId,
        leadId: updated.id,
        action: 'LEAD_UPDATED',
        description: `Updated lead "${updated.name}"`,
      },
    });

    return updated;
  }

  async remove(tenantId: string, id: string, actorId: string) {
    const lead = await this.findOne(tenantId, id);
    await this.prisma.lead.delete({ where: { id } });

    await this.prisma.activityLog.create({
      data: {
        tenantId,
        actorId,
        action: 'LEAD_DELETED',
        description: `Deleted lead "${lead.name}"`,
      },
    });

    return { deleted: true, id };
  }
}
