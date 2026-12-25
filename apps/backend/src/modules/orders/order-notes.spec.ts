import { joinOrderNotes } from './order-notes';

describe('joinOrderNotes', () => {
  it('keeps the original wording first and the marker after it', () => {
    expect(joinOrderNotes('allergy: nuts', 'Split from 12')).toBe(
      'allergy: nuts · Split from 12',
    );
  });

  it('skips empty, blank and missing parts', () => {
    expect(joinOrderNotes(null, '  ', undefined, 'Merged into order 3')).toBe(
      'Merged into order 3',
    );
  });

  it('does not repeat an identical fragment', () => {
    expect(joinOrderNotes('no gluten', 'no gluten')).toBe('no gluten');
  });

  it('returns null when there is nothing to say', () => {
    expect(joinOrderNotes(null, '')).toBeNull();
  });
});
