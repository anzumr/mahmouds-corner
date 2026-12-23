import { describe, expect, it } from 'vitest';
import { menu, money } from '../../src/config/menu';

describe('money', () => {
  it('drops the cents on whole dollars and keeps both digits otherwise', () => expect([1000, 950, 100, 205].map(money)).toEqual(['$10', '$9.50', '$1', '$2.05']));
});
describe('menu', () => {
  it('has every line of the board: 8 platters, 9 sandwiches, 4 salads, 7 grill and sides, 2 drinks', () =>
    expect(Object.fromEntries(menu.map(s => [s.id, s.items.length]))).toEqual({ platters: 8, sandwiches: 9, salads: 4, grill: 7, drinks: 2 }));
  it('prices are whole cents, so a dollar amount typed by mistake is caught', () => {
    for (const i of menu.flatMap(s => s.items)) { expect(Number.isInteger(i.cents), i.name).toBe(true); expect(i.cents, i.name).toBeGreaterThanOrEqual(100); }
  });
  it('no item is listed twice in a section', () => { for (const s of menu) expect(new Set(s.items.map(i => i.name)).size).toBe(s.items.length); });
});
