import type { PlayerDevice } from '@gol/shared';

/** ไอคอนและชื่ออุปกรณ์ที่ผู้เล่นคุม — ใช้บนการ์ดด่านและ Role Brief */
export const DEVICE_ICON: Record<PlayerDevice, string> = {
  led: '💡', refillPump: '🚰', nutrient: '🧪', fan: '🌀', humidifier: '🌫️', airPump: '🫧', phDown: '⚗️',
};

export const DEVICE_NAME: Record<PlayerDevice, string> = {
  led: 'ไฟ LED', refillPump: 'ปั๊มเติมน้ำ', nutrient: 'ปุ๋ย A+B', fan: 'พัดลม', humidifier: 'เครื่องทำหมอก', airPump: 'ปั๊มลม', phDown: 'pH Down',
};
