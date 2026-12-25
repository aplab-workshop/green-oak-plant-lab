import { describe, expect, it } from 'vitest';
import { EC_PROBE_MIN_LEVEL_PCT, ecReading } from '../src/sensorRanges';

describe('ecReading (P64)', () => {
  it('is null while the probe is above the water and the plain value otherwise', () => {
    expect(ecReading({ ecMsCm: 80, waterLevelPct: 0 })).toBeNull();
    expect(ecReading({ ecMsCm: 6, waterLevelPct: EC_PROBE_MIN_LEVEL_PCT - 0.1 })).toBeNull();
    expect(ecReading({ ecMsCm: 5.7, waterLevelPct: EC_PROBE_MIN_LEVEL_PCT })).toBe(5.7);
    expect(ecReading({ ecMsCm: 1.2, waterLevelPct: 85 })).toBe(1.2);
  });
});
