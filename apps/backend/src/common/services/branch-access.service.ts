import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

// Phase 1 tenancy check: a branch belongs to exactly one restaurant, and a
// user belongs to exactly one restaurant — this confirms the branchId a
// request references actually belongs to the caller's restaurant. It does
// NOT yet enforce per-branch staff assignment (UserBranch is populated but
// not checked here); that's a deliberate Phase-later tightening once
// multi-branch staff scoping is actually needed, tracked in ROADMAP.md.
@Injectable()
export class BranchAccessService {
  constructor(private readonly prisma: PrismaService) {}

  // `branchId` arrives straight from `?branchId=` and is typed `string` only by
  // convention. Left out, it is `undefined`, and Prisma silently DROPS an
  // undefined filter: `where: { id: undefined, restaurantId }` matches any of
  // the caller's own branches and passes, and the service that follows runs
  // `where: { branchId: undefined }`, which is unscoped across every tenant.
  // `?branchId[not]=x` and `?branchId[]=a` arrive as an object or array, which
  // Prisma treats as a filter. Only one non-empty string is a branch id, so
  // reject everything else before it reaches a query.
  async assertAccess(restaurantId: string, branchId: unknown): Promise<void> {
    if (typeof branchId !== 'string' || branchId.length === 0) {
      throw new BadRequestException('branchId is required');
    }
    const branch = await this.prisma.branch.findFirst({
      where: { id: branchId, restaurantId },
      select: { id: true },
    });
    if (!branch) {
      throw new ForbiddenException('Branch not found or not accessible');
    }
  }
}
