import { websiteBlockedItemsWhere } from './website-orderable';

describe('websiteBlockedItemsWhere', () => {
  it('blocks items whose category is hidden from the website or switched off', () => {
    const where = websiteBlockedItemsWhere('b1', ['m1', 'm2']);
    expect(where).toEqual({
      id: { in: ['m1', 'm2'] },
      branchId: 'b1',
      category: { OR: [{ showOnWebsite: false }, { isActive: false }] },
    });
  });

  it("stays scoped to the branch so another branch's item ids are never matched", () => {
    expect(websiteBlockedItemsWhere('b1', ['x']).branchId).toBe('b1');
  });
});
