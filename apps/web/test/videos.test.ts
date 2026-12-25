import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LEVELS } from '@gol/sim-core';
import type { LabSnapshot } from '@gol/shared';
import { HOME_VIDEOS, LEVEL_VIDEO, STORY_VIDEO, embedUrl, watchUrl } from '../src/game/videos';
import { holdTime } from '../src/store/holdTime';
import { useLabStore } from '../src/store/labStore';
import { sendCommand } from '../src/store/api';

vi.mock('../src/store/api', () => ({ sendCommand: vi.fn(async () => true) }));

describe('วิดีโอในเกม (P65 / SPEC § 4.55)', () => {
  it('ทุกด่านมีคลิปของตัวเอง', () => {
    const clips = LEVELS.map((l) => LEVEL_VIDEO[l.id]);
    expect(clips.map((v) => v?.title)).toEqual(LEVELS.map((l) => expect.stringContaining(`ด่าน ${l.id.slice(1)}`)));
  });

  it('หน้า Home เรียง 5 ตอน เริ่มจากเรื่องราว และรวม EP3 แบบทุกด่าน', () => {
    expect(HOME_VIDEOS[0]).toBe(STORY_VIDEO);
    expect(HOME_VIDEOS.map((v) => v.youtubeId)).toEqual(['Iz4S8mejOzQ', '8qsszstWGaU', 'xEC-3AdmZP8', 'YGhGWqLozzU', 'HOWNDn1B8Kg']);
  });

  it('ไม่มีคลิปซ้ำ และรหัสถูกรูปแบบ YouTube', () => {
    const ids = [...HOME_VIDEOS, ...Object.values(LEVEL_VIDEO)].map((v) => v.youtubeId);
    expect(new Set(ids).size).toBe(9);
    for (const id of ids) expect(id).toMatch(/^[\w-]{11}$/);
  });

  it('ฝังผ่านโดเมน nocookie และมีลิงก์สำรอง', () => {
    expect(new URL(embedUrl(STORY_VIDEO)).origin).toBe('https://www.youtube-nocookie.com');
    expect(new URL(embedUrl(STORY_VIDEO)).pathname).toBe('/embed/Iz4S8mejOzQ');
    expect(watchUrl(STORY_VIDEO)).toBe('https://youtu.be/Iz4S8mejOzQ');
  });
});

describe('ซับอัตโนมัติของ YouTube (SPEC § 4.55)', () => {
  it('Player ใช้ภาษาอังกฤษเสมอ — ภาษาไทยทำให้ซับอัตโนมัติขึ้นทับซับในคลิป', () => {
    expect(new URL(embedUrl(STORY_VIDEO)).searchParams.get('hl')).toBe('en');
  });
});

describe('หยุดเวลาระหว่างดู (SPEC § 4.52, § 4.55)', () => {
  const snap = (paused: boolean, status = 'playing', runId = 'r1') =>
    useLabStore.setState({ snapshot: { labId: 'lab01', runId, paused, game: { status } } as unknown as LabSnapshot });
  const sent = () => vi.mocked(sendCommand).mock.calls.map(([c]) => c.type);
  const settle = () => new Promise((r) => setTimeout(r));
  beforeEach(() => vi.mocked(sendCommand).mockClear());

  it('กำลังเล่น → หยุด แล้วเดินต่อเมื่อปิด', async () => {
    snap(false);
    const release = holdTime();
    expect(sent()).toEqual(['pause']);
    snap(true);
    release();
    await settle();
    expect(sent()).toEqual(['pause', 'resume']);
  });

  it('ผู้เล่นหยุดไว้เอง หรือยังไม่เริ่ม → ไม่แตะเวลา', async () => {
    for (const [paused, status] of [[true, 'playing'], [true, 'ready']] as const) {
      snap(paused, status);
      holdTime()();
    }
    await settle();
    expect(sent()).toEqual([]);
  });

  it('เปลี่ยนรอบระหว่างเปิดอยู่ → ไม่ปลุกรอบใหม่', async () => {
    snap(false);
    const release = holdTime();
    snap(true, 'playing', 'r2');
    release();
    await settle();
    expect(sent()).toEqual(['pause']);
  });
});
