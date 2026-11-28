import { safeExcelCellValue } from '../../app/utils/export-excel.js';

describe('safeExcelCellValue', () => {
  it.each(['=1+1', '+1+1', '-1+1', '@SUM(A1)', '\t=1+1'])(
    'keeps formula-like text as text: %s',
    (value) => {
      expect(safeExcelCellValue(value)).toEqual({
        richText: [{ text: value }],
      });
    },
  );

  it('keeps ordinary values unchanged', () => {
    expect(safeExcelCellValue('Mialy')).toBe('Mialy');
    expect(safeExcelCellValue(125)).toBe(125);
    expect(safeExcelCellValue(null)).toBeNull();
  });
});
