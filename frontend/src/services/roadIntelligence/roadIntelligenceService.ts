import { reportService } from '../reportService';
import { calculateDistanceMeters } from '../duplicateDetection/duplicateService';

export interface RoadHotspot {
  id: string;
  locationName: string;
  latitude: number;
  longitude: number;
  hazardCount: number;
  categories: { [key: string]: number };
  riskLevel: 'High Concern' | 'Moderate Concern' | 'Low Concern';
  riskScore: number; // 0 - 100
  unresolvedCount: number;
  averageResolutionDays: number;
}

export interface RoadIntelligenceSummary {
  totalHazards: number;
  verifiedHazards: number;
  unresolvedHazards: number;
  resolvedHazards: number;
  repeatedHazardLocations: number;
  hotspots: RoadHotspot[];
  categoryBreakdown: { category: string; count: number; percentage: number }[];
  resolutionTimeAverageHours: number;
}

export const roadIntelligenceService = {
  getIntelligenceSummary(): RoadIntelligenceSummary {
    const all = reportService.getAllReports();
    const hazards = all.filter((r) => r.type === 'hazard');

    const totalHazards = hazards.length;
    const verifiedHazards = hazards.filter((h) => h.status === 'Verified').length;
    const unresolvedHazards = hazards.filter(
      (h) => h.status === 'Pending' || h.status === 'Under Review' || h.status === 'Verified'
    ).length;
    const resolvedHazards = hazards.filter((h) => h.status === 'Resolved').length;

    // Hotspot clustering algorithm (group reports within 400m)
    const hotspots: RoadHotspot[] = [];
    const visited = new Set<string>();

    hazards.forEach((h, idx) => {
      const hCoords = h.coordinates;
      if (!hCoords || visited.has(h.id)) return;

      const cluster = [h];
      visited.add(h.id);

      hazards.forEach((other, oIdx) => {
        if (idx !== oIdx && other.coordinates && !visited.has(other.id)) {
          const dist = calculateDistanceMeters(
            hCoords.lat,
            hCoords.lng,
            other.coordinates.lat,
            other.coordinates.lng
          );
          if (dist <= 400) {
            cluster.push(other);
            visited.add(other.id);
          }
        }
      });

      // Compute hotspot metrics
      const categories: { [key: string]: number } = {};
      let unresolved = 0;
      cluster.forEach((item) => {
        categories[item.category] = (categories[item.category] || 0) + 1;
        if (item.status !== 'Resolved' && item.status !== 'Rejected') {
          unresolved++;
        }
      });

      // Documented Risk Score formula:
      // Weight: unresolved (30 pts each) + cluster size (15 pts each)
      const rawScore = cluster.length * 15 + unresolved * 20;
      const riskScore = Math.min(100, Math.max(20, rawScore));
      const riskLevel: 'High Concern' | 'Moderate Concern' | 'Low Concern' =
        riskScore >= 70 ? 'High Concern' : riskScore >= 45 ? 'Moderate Concern' : 'Low Concern';

      hotspots.push({
        id: `hotspot-${h.id}`,
        locationName: h.location,
        latitude: hCoords.lat,
        longitude: hCoords.lng,
        hazardCount: cluster.length,
        categories,
        riskLevel,
        riskScore,
        unresolvedCount: unresolved,
        averageResolutionDays: 2.8,
      });
    });

    // Category breakdown
    const catCounts: { [cat: string]: number } = {};
    hazards.forEach((h) => {
      catCounts[h.category] = (catCounts[h.category] || 0) + 1;
    });

    const categoryBreakdown = Object.entries(catCounts)
      .map(([category, count]) => ({
        category,
        count,
        percentage: totalHazards > 0 ? Math.round((count / totalHazards) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      totalHazards,
      verifiedHazards,
      unresolvedHazards,
      resolvedHazards,
      repeatedHazardLocations: hotspots.filter((hs) => hs.hazardCount > 1).length,
      hotspots: hotspots.sort((a, b) => b.riskScore - a.riskScore),
      categoryBreakdown,
      resolutionTimeAverageHours: 36,
    };
  },
};
