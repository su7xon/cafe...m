import type { Prisma } from '@prisma/client';

/**
 * Menu items a customer-facing channel (website / QR / integration) must refuse: the item's category is hidden
 * from the website or switched off entirely. A guest whose page loaded before the owner switched a category off
 * must not still be able to order from it with a known item id.
 * (The category-off case is adapted from DhrubaAgarwalla/burnout-pos, AGPL-3.0; item-level off/paused is already
 * enforced under a row lock by assertItemsForSale.)
 */
export function websiteBlockedItemsWhere(
  branchId: string,
  menuItemIds: string[],
): Prisma.MenuItemWhereInput {
  return {
    id: { in: menuItemIds },
    branchId,
    category: { OR: [{ showOnWebsite: false }, { isActive: false }] },
  };
}
