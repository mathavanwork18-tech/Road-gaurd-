import { test, expect } from 'vitest';
import { en } from './src/localization/en/index';
import { ta } from './src/localization/ta/index';
import { hi } from './src/localization/hi/index';
import { reportService } from './src/services/reportService';
import { duplicateDetectionService } from './src/services/duplicateDetection/duplicateService';
import { roadIntelligenceService } from './src/services/roadIntelligence/roadIntelligenceService';
import { hazardAlertService } from './src/services/hazardAlerts/hazardAlertService';
import { draftService } from './src/services/drafts/draftService';

describe('RoadGuard India QA Automated Suite', () => {
  test('1. Localization key symmetry between EN, TA, and HI', () => {
    function extractKeys(obj: any, prefix = ''): string[] {
      let keys: string[] = [];
      for (const [k, v] of Object.entries(obj)) {
        const full = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === 'object' && !Array.isArray(v)) {
          keys = keys.concat(extractKeys(v, full));
        } else {
          keys.push(full);
        }
      }
      return keys.sort();
    }

    const enKeys = extractKeys(en);
    const taKeys = extractKeys(ta);
    const hiKeys = extractKeys(hi);

    expect(enKeys.length).toBeGreaterThan(150);
    expect(taKeys).toEqual(enKeys);
    expect(hiKeys).toEqual(enKeys);
  });

  test('2. Report Service CRUD & Status Progression', () => {
    const initial = reportService.getAllReports();
    expect(initial.length).toBeGreaterThan(0);

    // Create report
    const newRep = reportService.createReport({
      type: 'hazard',
      category: 'Potholes',
      description: 'Audit test pothole',
      location: 'Anna Salai Test Road',
      coordinates: { lat: 13.0827, lng: 80.2707 },
      severity: 'High',
    });
    expect(newRep.id).toMatch(/^RG-2026-/);
    expect(newRep.status).toBe('Pending');

    // Update status to Verified
    reportService.updateReportStatus(newRep.id, 'Verified', 'Verified by test', 'Inspector Tester');
    const updated = reportService.getReportById(newRep.id);
    expect(updated?.status).toBe('Verified');
    expect(updated?.officerRemarks).toBe('Verified by test');
  });

  test('3. Duplicate Detection within configured proximity', () => {
    // Same coordinate as Chennai pothole
    const check = duplicateDetectionService.checkDuplicates('Signal jumping', { lat: 13.0067, lng: 80.2038 });
    expect(check.isPotentialDuplicate).toBe(true);
    expect(check.matchingReports.length).toBeGreaterThan(0);
    expect(check.matchingReports[0].distanceMeters).toBeLessThan(100);
  });

  test('4. Road Intelligence Hotspot Clustering', () => {
    const summary = roadIntelligenceService.getIntelligenceSummary();
    expect(summary.totalHazards).toBeGreaterThanOrEqual(0);
    expect(Array.isArray(summary.hotspots)).toBe(true);
    expect(Array.isArray(summary.categoryBreakdown)).toBe(true);
  });

  test('5. Draft Persistence', () => {
    draftService.saveDraft({
      id: 'draft-hazard',
      type: 'hazard',
      category: 'Potholes',
      location: 'Test Location',
      description: 'Draft description',
    });

    const retrieved = draftService.getDraft('hazard');
    expect(retrieved?.location).toBe('Test Location');
    expect(retrieved?.status).toBe('saved');

    draftService.deleteDraft('hazard');
    expect(draftService.getDraft('hazard')).toBeNull();
  });

  test('6. Hazard Proximity Alerts & Quiet Hours logic', () => {
    const prefs = hazardAlertService.getPreferences();
    expect(prefs.radiusKm).toBeGreaterThan(0);
    const quiet = hazardAlertService.isQuietHours({
      ...prefs,
      quietHoursEnabled: true,
      quietHoursStart: '00:00',
      quietHoursEnd: '23:59',
    });
    expect(quiet).toBe(true);
  });
});
