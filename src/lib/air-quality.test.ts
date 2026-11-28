import { describe, expect, it } from 'vitest';
import { advise, getDemoReading } from './air-quality';
describe('air quality decisions', () => {
  it('never invents missing readings', () => { const r=getDemoReading('Unknown'); expect(r.aqi).toBeNull(); expect(r.source).toBe('unavailable'); expect(r.pollutants).toEqual([]); });
  it('keeps sample data labeled demo', () => { expect(getDemoReading('Bengaluru').source).toBe('demo'); });
  it('uses the provider category instead of deriving it from a number', () => { const r={...getDemoReading('Chennai'),category:'Hazardous' as const}; expect(advise(r,'Walking','No particular concerns').level).toBe('caution'); });
  it('considers respiratory sensitivity for moderate air', () => { const r=getDemoReading('Bengaluru'); expect(advise(r,'Cycling','Respiratory sensitivity').title).toBe('Keep it light and take breaks'); });
  it('allows withholding sensitivity without assuming a condition', () => { expect(advise(getDemoReading('Bengaluru'),'Walking','Prefer not to say').reason).not.toContain('Your respiratory sensitivity'); });
  it('recommends indoor alternatives for unhealthy air', () => { expect(advise(getDemoReading('New Delhi'),'Outdoor exercise','No particular concerns').title).toBe('Choose an indoor alternative'); });
  it('explains why strenuous activity changes exposure', () => { expect(advise(getDemoReading('Bengaluru'),'Cycling','No particular concerns').reason).toContain('strenuous activity'); });
  it('does not infer a safe activity from unavailable data', () => { expect(advise(getDemoReading('Unknown'),'Walking','No particular concerns').level).toBe('unknown'); });
});