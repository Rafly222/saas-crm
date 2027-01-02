import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { InviteMemberDto } from './dto/invite-member.dto';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto';
import { UpdateTenantDto } from './dto/update-tenant.dto';

@Injectable()
export class TenantsService {
  constructor(private readonly prisma: PrismaService) {}

  async getTenant(tenantId: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        subscription: true,
        _count: {
          select: { memberships: true, leads: true, deals: true },
        },
      },
    });
    if (!tenant) {
      throw new NotFoundException('Tenant workspace not found');
    }
    return tenant;
  }

  async updateTenant(tenantId: string, dto: UpdateTenantDto, actorId: string) {
    const updated = await this.prisma.tenant.update({
      where: { id: tenantId },
      data: { name: dto.name },
    });

    await this.prisma.activityLog.create({
      data: {
        tenantId,
        actorId,
        action: 'TENANT_UPDATED',
        description: `Workspace name updated to "${dto.name}"`,
      },
    });

    return updated;
  }

  async listMembers(tenantId: string) {
    return this.prisma.membership.findMany({
      where: { tenantId },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatarUrl: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async inviteMember(
    tenantId: string,
    dto: InviteMemberDto,
    actorId: string,
    actorRole: Role,
  ) {
    if (dto.role === Role.OWNER && actorRole !== Role.OWNER) {
      throw new ForbiddenException('Only OWNER can invite another OWNER');
    }

    let user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!user) {
      const tempPasswordHash = await bcrypt.hash('TempPass123!', 10);
      user = await this.prisma.user.create({
        data: {
          email: dto.email,
          name: dto.name,
          passwordHash: tempPasswordHash,
        },
      });
    }

    const existingMembership = await this.prisma.membership.findUnique({
      where: {
        userId_tenantId: {
          userId: user.id,
          tenantId,
        },
      },
    });

    if (existingMembership) {
      throw new ConflictException('User is already a member of this workspace');
    }

    const membership = await this.prisma.membership.create({
      data: {
        userId: user.id,
        tenantId,
        role: dto.role,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    await this.prisma.activityLog.create({
      data: {
        tenantId,
        actorId,
        action: 'MEMBER_INVITED',
        description: `Invited ${dto.email} with role ${dto.role}`,
      },
    });

    return membership;
  }

  async updateMemberRole(
    tenantId: string,
    memberId: string,
    dto: UpdateMemberRoleDto,
    actorId: string,
    actorRole: Role,
  ) {
    const membership = await this.prisma.membership.findFirst({
      where: { id: memberId, tenantId },
    });

    if (!membership) {
      throw new NotFoundException('Membership not found in this workspace');
    }

    if (membership.role === Role.OWNER && actorRole !== Role.OWNER) {
      throw new ForbiddenException('Only OWNER can change an OWNER role');
    }

    if (dto.role === Role.OWNER && actorRole !== Role.OWNER) {
      throw new ForbiddenException('Only OWNER can promote a member to OWNER');
    }

    const updated = await this.prisma.membership.update({
      where: { id: memberId },
      data: { role: dto.role },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    await this.prisma.activityLog.create({
      data: {
        tenantId,
        actorId,
        action: 'MEMBER_ROLE_UPDATED',
        description: `Updated ${updated.user.email} role to ${dto.role}`,
      },
    });

    return updated;
  }

  async removeMember(tenantId: string, memberId: string, actorId: string) {
    const membership = await this.prisma.membership.findFirst({
      where: { id: memberId, tenantId },
      include: { user: { select: { email: true } } },
    });

    if (!membership) {
      throw new NotFoundException('Membership not found in this workspace');
    }

    if (membership.role === Role.OWNER) {
      throw new BadRequestException('Cannot remove the workspace OWNER');
    }

    if (membership.userId === actorId) {
      throw new BadRequestException('Cannot remove yourself from the workspace');
    }

    await this.prisma.membership.delete({ where: { id: memberId } });

    await this.prisma.activityLog.create({
      data: {
        tenantId,
        actorId,
        action: 'MEMBER_REMOVED',
        description: `Removed ${membership.user.email} from workspace`,
      },
    });

    return { deleted: true, id: memberId };
  }
}
