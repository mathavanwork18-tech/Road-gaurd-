import { reportService } from './reportService';
import { ReportItem } from '../types';

export const hazardService = {
  getApprovedPublicHazards(): ReportItem[] {
    const all = reportService.getAllReports();
    return all.filter((r) => r.type === 'hazard' && (r.isPublicApproved || r.status === 'Verified' || r.status === 'Under Review'));
  },

  getHazardsForRiskMap() {
    return this.getApprovedPublicHazards().map((h) => ({
      id: h.id,
      category: h.category,
      location: h.location,
      coordinates: h.coordinates || { lat: 13.0827, lng: 80.2707 },
      status: h.status,
      severity: h.severity || 'Medium',
      date: h.date,
      description: h.description,
      photo: h.evidenceUrl,
    }));
  }
};
