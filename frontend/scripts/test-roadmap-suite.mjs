/**
 * RoadGuard India — Road Map & Geospatial Test Suite
 * Validates:
 * 1. Risk Scoring (Deterministic checks, resolved=0, severity order)
 * 2. Time Decay (Exponential falloff, bounds)
 * 3. Coordinate Validation (WGS84 lat/lng range, NaN rejection)
 * 4. Haversine Distance (Known distance checks)
 * 5. Spatial Grouping (Cluster proximity)
 * 6. Duplicate Detection (Thresholds, match confidence)
 * 7. Area Risk Aggregation (No "SAFE" without data, insufficient_data check)
 */

let passed = 0;
let failed = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    passed++;
    console.log(`[PASS] ${testName}`);
  } else {
    failed++;
    console.error(`[FAIL] ${testName} -> ${details}`);
  }
}

// 1. Coordinate Validation Logic
function isValidCoordinate(coord) {
  if (!coord) return false;
  const { lat, lng } = coord;
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (isNaN(lat) || isNaN(lng) || !isFinite(lat) || !isFinite(lng)) return false;
  return lat >= -90.0 && lat <= 90.0 && lng >= -180.0 && lng <= 180.0;
}

// 2. Distance Calculation
const EARTH_RADIUS_METERS = 6371000;
function calculateHaversineDistance(coord1, coord2) {
  if (!isValidCoordinate(coord1) || !isValidCoordinate(coord2)) return Infinity;
  const lat1Rad = (coord1.lat * Math.PI) / 180;
  const lat2Rad = (coord2.lat * Math.PI) / 180;
  const deltaLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const deltaLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

function formatDistance(distanceMeters) {
  if (distanceMeters === undefined || distanceMeters === null || !isFinite(distanceMeters)) {
    return 'Distance unknown';
  }
  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)} m away`;
  }
  const km = distanceMeters / 1000;
  return `${km.toFixed(1)} km away`;
}

// 3. Time Decay
function calculateTimeDecay(reportedAtIso, lambda = 0.05) {
  const reportedTime = new Date(reportedAtIso).getTime();
  if (isNaN(reportedTime)) return 0.5;
  const ageMs = Math.max(0, Date.now() - reportedTime);
  const ageDays = ageMs / (1000 * 60 * 60 * 24);
  const rawDecay = Math.exp(-lambda * ageDays);
  return Math.max(0.1, Math.min(1.0, rawDecay));
}

// 4. Risk Scoring
const SEVERITY_WEIGHTS = { Low: 1.0, Medium: 2.0, High: 3.5, Critical: 5.0 };
const VERIFICATION_FACTORS = { Pending: 0.7, 'Under Review': 0.85, Verified: 1.2, Rejected: 0.0, Resolved: 0.0 };

function calculateConfirmationFactor(confirmations = 0) {
  const clamped = Math.max(0, confirmations);
  return 1.0 + Math.min(0.8, Math.log1p(clamped) * 0.35);
}

function calculateIndividualRiskScore(issue) {
  if (issue.status === 'Resolved' || issue.status === 'Rejected') return 0.0;
  const severityWeight = SEVERITY_WEIGHTS[issue.severity] || 2.0;
  const verificationFactor = VERIFICATION_FACTORS[issue.status] || 0.7;
  const confirmationFactor = calculateConfirmationFactor(issue.confirmationCount);
  const recencyFactor = calculateTimeDecay(issue.reportedAt);
  const rawScore = severityWeight * verificationFactor * confirmationFactor * recencyFactor;
  const normalized = (rawScore / 10.8) * 100;
  return Math.max(0.0, Math.min(100.0, Math.round(normalized * 10) / 10));
}

// 5. Area Risk Aggregation
function aggregateAreaRisk(center, issues, maxRadiusMeters = 1000) {
  const activeIssues = issues.filter(i => i.status !== 'Resolved' && i.status !== 'Rejected');
  if (activeIssues.length === 0) {
    return {
      level: 'insufficient_data',
      score: 0.0,
      activeIssueCount: 0,
      description: 'No active road reports in this specific area',
    };
  }
  let totalWeightedScore = 0;
  let totalWeights = 0;
  for (const issue of activeIssues) {
    const dist = calculateHaversineDistance(center, issue.coordinates);
    if (dist > maxRadiusMeters) continue;
    const distanceWeight = Math.max(0.2, 1.0 - (dist / maxRadiusMeters) * 0.8);
    const indRisk = calculateIndividualRiskScore(issue);
    totalWeightedScore += indRisk * distanceWeight;
    totalWeights += distanceWeight;
  }
  const aggregatedScore = totalWeights > 0 ? totalWeightedScore / totalWeights : 0.0;
  const rounded = Math.round(aggregatedScore * 10) / 10;
  const level = rounded >= 80 ? 'critical' : rounded >= 55 ? 'high' : rounded >= 25 ? 'moderate' : 'low';
  return {
    level,
    score: rounded,
    activeIssueCount: activeIssues.length,
    description: `${level.toUpperCase()} reported risk in area`,
  };
}

// 6. Duplicate Detection
function findDuplicateCandidates(target, existingIssues) {
  const candidates = [];
  for (const existing of existingIssues) {
    if (existing.status === 'Resolved' || existing.status === 'Rejected') continue;
    const dist = calculateHaversineDistance(target.coordinates, existing.coordinates);
    if (dist > 80) continue;
    const timeDiffMs = Math.abs(Date.now() - new Date(existing.reportedAt).getTime());
    const timeDiffHours = timeDiffMs / (1000 * 60 * 60);
    const categoryExact = existing.category.toLowerCase() === target.category.toLowerCase();
    const distanceScore = Math.max(0, 1.0 - dist / 80);
    const recencyScore = timeDiffHours <= 72 ? 1.0 : 0.5;
    let confidence = distanceScore * 0.5 + recencyScore * 0.2 + (categoryExact ? 0.3 : 0.0);
    confidence = Math.min(1.0, Math.round(confidence * 100) / 100);
    if (confidence >= 0.6) {
      candidates.push({ existingIssue: existing, distanceMeters: Math.round(dist), matchConfidence: confidence });
    }
  }
  return candidates;
}

console.log('================================================================');
console.log('ROADGUARD INDIA — ROAD MAP & GEOSPATIAL ALGORITHM TEST SUITE');
console.log('================================================================');

// 1. Coordinate Validation
assert(isValidCoordinate({ lat: 13.0827, lng: 80.2707 }), 'Valid Chennai Coordinate', 'Expected true');
assert(!isValidCoordinate({ lat: 95.0, lng: 80.2707 }), 'Invalid Latitude (>90) Rejected', 'Expected false');
assert(!isValidCoordinate({ lat: 13.0827, lng: 185.0 }), 'Invalid Longitude (>180) Rejected', 'Expected false');
assert(!isValidCoordinate({ lat: NaN, lng: 80.0 }), 'NaN Coordinate Rejected', 'Expected false');

// 2. Distance Calculation (Chennai to Bengaluru is approx 290 - 300 km)
const chennai = { lat: 13.0827, lng: 80.2707 };
const bengaluru = { lat: 12.9716, lng: 77.5946 };
const distMeters = calculateHaversineDistance(chennai, bengaluru);
const distKm = distMeters / 1000;
assert(distKm >= 280 && distKm <= 310, `Haversine Distance (Measured: ${distKm.toFixed(1)} km)`, 'Expected 280-310km');
assert(formatDistance(350) === '350 m away', 'Format Distance (<1km)');
assert(formatDistance(2450) === '2.5 km away', 'Format Distance (>=1km)');

// 3. Time Decay
const recentIso = new Date().toISOString();
const oldDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
const recentDecay = calculateTimeDecay(recentIso);
const oldDecay = calculateTimeDecay(oldDate);
assert(recentDecay >= 0.95, `Recent report decay is high (${recentDecay.toFixed(2)})`);
assert(oldDecay < recentDecay && oldDecay >= 0.1, `Older report decays smoothly (${oldDecay.toFixed(2)})`);

// 4. Individual Risk Scoring
const criticalActiveIssue = {
  id: 'T1',
  category: 'Potholes',
  severity: 'Critical',
  title: 'Critical Crater',
  description: 'Deep road hazard',
  locationName: 'Main Rd',
  coordinates: chennai,
  status: 'Verified',
  isPublicApproved: true,
  reportedAt: recentIso,
  confirmationCount: 5,
};

const lowUnverifiedIssue = {
  id: 'T2',
  category: 'Potholes',
  severity: 'Low',
  title: 'Minor crack',
  description: 'Minor road defect',
  locationName: 'Back Lane',
  coordinates: chennai,
  status: 'Pending',
  isPublicApproved: true,
  reportedAt: oldDate,
  confirmationCount: 0,
};

const resolvedIssue = {
  ...criticalActiveIssue,
  id: 'T3',
  status: 'Resolved',
};

const scoreCritical = calculateIndividualRiskScore(criticalActiveIssue);
const scoreLow = calculateIndividualRiskScore(lowUnverifiedIssue);
const scoreResolved = calculateIndividualRiskScore(resolvedIssue);

assert(scoreCritical > scoreLow, `Critical Verified (${scoreCritical}) scores higher than Low Unverified (${scoreLow})`);
assert(scoreResolved === 0.0, `Resolved issues contribute exactly 0.0 to active risk (Score: ${scoreResolved})`);

// 5. Area Risk Aggregation
const emptyAssessment = aggregateAreaRisk(chennai, []);
assert(emptyAssessment.level === 'insufficient_data', 'Zero reports area returns insufficient_data (NEVER "SAFE")');
assert(!emptyAssessment.description.toLowerCase().includes('safe'), 'Zero reports description does not claim "SAFE"');

const activeAssessment = aggregateAreaRisk(chennai, [criticalActiveIssue]);
assert(activeAssessment.level === 'high' || activeAssessment.level === 'critical', `Active critical report yields elevated risk level (${activeAssessment.level})`);

// 6. Duplicate Detection
const nearbyCandidate = {
  category: 'Potholes',
  coordinates: { lat: 13.0068, lng: 80.2039 }, // ~15m away
};

const duplicates = findDuplicateCandidates(nearbyCandidate, [
  {
    ...criticalActiveIssue,
    coordinates: { lat: 13.0067, lng: 80.2038 },
  },
]);

assert(duplicates.length > 0, `Duplicate detected within 15m radius (Found: ${duplicates.length})`);
assert(duplicates[0]?.matchConfidence >= 0.7, `Duplicate match confidence is high (${duplicates[0]?.matchConfidence})`);

console.log('================================================================');
console.log(`TOTAL TESTS: ${passed + failed} | PASS: ${passed} | FAIL: ${failed}`);
console.log('================================================================');

if (failed === 0) {
  console.log('✅ ALL ROAD MAP ALGORITHM TESTS PASSED DETERMINISTICALLY');
  process.exit(0);
} else {
  console.error('❌ SOME TESTS FAILED');
  process.exit(1);
}
