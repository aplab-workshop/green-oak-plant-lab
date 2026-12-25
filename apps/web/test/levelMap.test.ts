import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { LabSnapshot, LevelId } from '@gol/shared';
import { localFetch } from '../src/demo/localServer';
import { LevelMap } from '../src/game/LevelMap';

const store = vi.hoisted(() => ({ state: { snapshot: null as unknown, commandError: null } }));
vi.mock('../src/store/labStore', async (load) => ({
  ...(await load<typeof import('../src/store/labStore')>()),
  useLabStore: Object.assign((pick: (s: typeof store.state) => unknown) => pick(store.state), { getState: () => store.state }),
}));

const mapFor = async (levelId: LevelId) => {
  const res = await localFetch('/api/labs/lab01/commands', { method: 'POST', body: JSON.stringify({ type: 'selectLevel', levelId }) });
  store.state.snapshot = (await res.json()) as LabSnapshot;
  return renderToStaticMarkup(createElement(LevelMap, { onDone: () => {} }));
};

describe('วิดีโอในแผนที่ด่าน (P65 / SPEC § 4.55)', () => {
  it('ปุ่มดูวิธีเล่นเป็นคลิปของด่านที่เปิดดู และยังไม่โหลด YouTube', async () => {
    for (const [id, title] of [['L1', 'วิธีเล่นด่าน 1'], ['L3', 'วิธีเล่นด่าน 3']] as const) {
      const html = await mapFor(id);
      expect(html).toContain('ดูวิธีเล่น');
      expect(html).toContain(`title="${title}"`);
      expect(html).not.toContain('youtube');
    }
  });
});
