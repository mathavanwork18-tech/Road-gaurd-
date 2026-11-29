/**
 * Area Risk Aggregation Algorithm
 * Calculates localized area risk scores using distance-weighted kernel aggregation:
 * AreaRisk = Sum(IndividualRisk_i * DistanceWeight_i)
 * 
 * Safety Rules:
 * - NEVER return "SAFE" merely because zero reports exist.
 * - Return 'insufficient_data' when zero reports are present.
 * - Categorize into 'low', 'moderate', 'high', 'critical', 'insufficient_data'.
 */

import { RoadIssue, GeoCoordinate, AreaRiskAssessment, ReportedRiskLevel } from '../types/roadMap.types';
import { calculateIndividualRiskScore } from './riskScore';
import { calculateHaversineDistance } from '../utils/distanceCalculation';

export const RISK_THRESHOLDS = {
  moderate: 25.0,
  high: 55.0,
  critical: 80.0,
};

export function classifyRiskLevel(score: number, activeCount: number): ReportedRiskLevel {
  if (activeCount === 0) return 'insufficient_data';
  if (score >= RISK_THRESHOLDS.critical) return 'critical';
  if (score >= RISK_THRESHOLDS.high) return 'high';
  if (score >= RISK_THRESHOLDS.moderate) return 'moderate';
  return 'low';
}

export function describeRiskLevel(level: ReportedRiskLevel, count: number): string {
  switch (level) {
    case 'critical':
      return `Critical reported road hazards (${count} active)`;
    case 'high':
      return `High reported road hazard density (${count} active)`;
    case 'moderate':
      return `Moderate road problems reported nearby (${count} active)`;
    case 'low':
      return `Low reported risk (${count} minor report${count === 1 ? '' : 's'})`;
    case 'insufficient_data':
    default:
      return 'No active road reports in this specific area';
  }
}

export function aggregateAreaRisk(
  center: GeoCoordinate,
  issues: RoadIssue[],
  maxRadiusMeters: number = 1000
): AreaRiskAssessment {
  const activeIssues = issues.filter(i => i.status !== 'Resolved' && i.status !== 'Rejected');

  if (activeIssues.length === 0) {
    return {
      level: 'insufficient_data',
      score: 0.0,
      activeIssueCount: 0,
      criticalCount: 0,
      description: 'No active road reports in this specific area',
      centerCoordinate: center,
      radiusMeters: maxRadiusMeters,
    };
  }

  let totalWeightedScore = 0;
  let totalWeights = 0;
  let criticalCount = 0;

  for (const issue of activeIssues) {
    const dist = calculateHaversineDistance(center, issue.coordinates);
    if (dist > maxRadiusMeters) continue;

    // Linear distance falloff: 1.0 at 0m, 0.2 at maxRadius
    const distanceWeight = Math.max(0.2, 1.0 - (dist / maxRadiusMeters) * 0.8);
    const indRisk = calculateIndividualRiskScore(issue);

    totalWeightedScore += indRisk * distanceWeight;
    totalWeights += distanceWeight;

    if (issue.severity === 'Critical') {
      criticalCount++;
    }
  }

  // Base aggregate score
  let aggregatedScore = totalWeights > 0 ? totalWeightedScore / totalWeights : 0.0;

  // Density bonus: if multiple issues are tightly clustered, elevate score responsibly
  if (activeIssues.length >= 3) {
    aggregatedScore = Math.min(100.0, aggregatedScore * 1.15);
  }

  const roundedScore = Math.round(aggregatedScore * 10) / 10;
  const level = classifyRiskLevel(roundedScore, activeIssues.length);

  return {
    level,
    score: roundedScore,
    activeIssueCount: activeIssues.length,
    criticalCount,
    description: describeRiskLevel(level, activeIssues.length),
    centerCoordinate: center,
    radiusMeters: maxRadiusMeters,
  };
}
