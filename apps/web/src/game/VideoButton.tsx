import { useRef, useState, type ReactNode } from 'react';
import { DetailDialog } from '../app/DetailDialog';
import { holdTime } from '../store/holdTime';
import { embedUrl, watchUrl, type GameVideo } from './videos';

/** ปุ่มเปิดวิดีโอในหน้าต่างซ้อน (P65 / SPEC § 4.55) — iframe มีเฉพาะตอนเปิด จึงไม่โหลด YouTube ก่อนกด และปิดแล้วเสียงหยุด */
export function VideoButton({ video, className, children }: { video: GameVideo; className: string; children: ReactNode }) {
  const [playing, setPlaying] = useState(false);
  const release = useRef(() => {});
  return <>
    <button type="button" className={className} title={video.title} onClick={() => { release.current = holdTime(); setPlaying(true); }}>{children}</button>
    {playing && <DetailDialog className="video-dialog" title={video.title} close={() => { setPlaying(false); release.current(); }}>
      <div className="video-frame">
        <span>กำลังโหลดวิดีโอ…</span>
        <iframe src={embedUrl(video)} title={video.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin" />
      </div>
      <p className="video-foot">วิดีโอไม่ขึ้น? ตรวจอินเทอร์เน็ต หรือ <a href={watchUrl(video)} target="_blank" rel="noopener">เปิดใน YouTube</a></p>
    </DetailDialog>}
  </>;
}
