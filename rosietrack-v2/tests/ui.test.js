
import { toThaiDate } from '../modules/ui.js';

test('toThaiDate formats date in th-TH', () => {
  const d = new Date('2024-01-15T00:00:00Z');
  const s = toThaiDate(d);
  expect(s).toMatch(/2567|2024/); // depending on locale calendar mapping in runtime
  expect(typeof s).toBe('string');
});
