import type { LevelId } from '@gol/shared';

/** วิดีโอแนะนำเกมบน YouTube แบบ Unlisted (P65 / SPEC § 4.55) — เปลี่ยนคลิปแก้ที่ไฟล์นี้ที่เดียว */
export interface GameVideo {
  youtubeId: string;
  title: string;
  /** นาที:วินาที */
  length: string;
}

export const STORY_VIDEO: GameVideo = { youtubeId: 'Iz4S8mejOzQ', title: 'เรื่องราวของเกม', length: '1:01' };

/** ด่านที่ไม่มีในรายการจะไม่มีปุ่มดูวิธีเล่น */
export const LEVEL_VIDEO: Partial<Record<LevelId, GameVideo>> = {
  L1: { youtubeId: 'hCPXBM-KlyI', title: 'วิธีเล่นด่าน 1', length: '0:41' },
  L2: { youtubeId: 'PEs3WF86x78', title: 'วิธีเล่นด่าน 2', length: '0:36' },
  L3: { youtubeId: 'D86YB2GZq_4', title: 'วิธีเล่นด่าน 3', length: '0:30' },
  L4: { youtubeId: 'PIPFVbGL1KQ', title: 'วิธีเล่นด่าน 4', length: '0:42' },
};

export const HOME_VIDEOS: readonly GameVideo[] = [
  STORY_VIDEO,
  { youtubeId: '8qsszstWGaU', title: 'รู้จักหน้าจอเกม', length: '2:55' },
  { youtubeId: 'xEC-3AdmZP8', title: 'วิธีเล่นครบทั้ง 4 ด่าน', length: '2:34' },
  { youtubeId: 'YGhGWqLozzU', title: 'ตัวเลขที่ผักต้องการ', length: '2:17' },
  { youtubeId: 'HOWNDn1B8Kg', title: 'หมอผัก: ดูอาการแล้วแก้ให้ถูก', length: '1:52' },
];

/** autoplay: เปิดหน้าต่างนี้ได้จากการกดปุ่มดูเท่านั้น จึงไม่ต้องกดเล่นซ้ำ
 *  hl=en: ถ้าเป็นไทย YouTube จะเปิดซับอัตโนมัติทับซับที่ฝังในคลิป */
export const embedUrl = (v: GameVideo): string =>
  `https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1&rel=0&playsinline=1&hl=en`;

export const watchUrl = (v: GameVideo): string => `https://youtu.be/${v.youtubeId}`;
