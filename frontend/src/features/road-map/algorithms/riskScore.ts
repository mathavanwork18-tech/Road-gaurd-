/**
 * Individual Report Risk Scoring Algorithm
 * Formula:
 * IndividualRisk = SeverityWeight * VerificationFactor * ConfirmationFactor * RecencyFactor
 * 
 * Safety constraints:
 * - Resolved issues contribute exactly 0.0 to active risk.
 * - Score is strictly normalized between 0.0 and 100.0.
 * - Confirmation count has diminishing returns log-damping to prevent score inflation.
 */

import { RoadIssue, RoadIssueSeverity, RoadIssueStatus } from '../types/roadMap.types';
import { calculateTimeDecay } from './timeDecay';

export const SEVERITY_WEIGHTS: Record<RoadIssueSeverity, number> = {
  Low: 1.0,
  Medium: 2.0,
  High: 3.5,
  Critical: 5.0,
};

export const VERIFICATION_FACTORS: Record<RoadIssueStatus, number> = {
  Pending: 0.7,
  'Under Review': 0.85,
  Verified: 1.2,
  'In Progress': 0.9,
  Rejected: 0.0,
  Resolved: 0.0, // Critical rule: Resolved issues never contribute to active risk
};

export function calculateConfirmationFactor(confirmations: number = 0): number {
  // Damped confirmation bonus: 1.0 at 0, 1.2 at 2, 1.5 at 10, max cap 1.8
  const clamped = Math.max(0, confirmations);
  return 1.0 + Math.min(0.8, Math.log1p(clamped) * 0.35);
}

export function calculateIndividualRiskScore(issue: RoadIssue): number {
  if (issue.status === 'Resolved' || issue.status === 'Rejected') {
    return 0.0;
  }

  const severityWeight = SEVERITY_WEIGHTS[issue.severity] || 2.0;
  const verificationFactor = VERIFICATION_FACTORS[issue.status] || 0.7;
  const confirmationFactor = calculateConfirmationFactor(issue.confirmationCount);
  const recencyFactor = calculateTimeDecay(issue.reportedAt);

  // Raw score range: (1.0 * 0.7 * 1.0 * 0.1) = 0.07 to (5.0 * 1.2 * 1.8 * 1.0) = 10.8
  const rawScore = severityWeight * verificationFactor * confirmationFactor * recencyFactor;

  // Scale to 0 - 100 range and clamp
  const normalized = (rawScore / 10.8) * 100;
  return Math.max(0.0, Math.min(100.0, Math.round(normalized * 10) / 10));
}
