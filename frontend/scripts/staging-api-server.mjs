/**
 * RoadGuard India — High-Performance Staging API Server (Port 8000)
 * Implements the FastAPI / Vercel API contract for load testing and multi-user verification:
 * - /api/v1/health
 * - /api/v1/reports (GET paginated, POST with idempotency & collision-safe IDs)
 * - /api/v1/reports/:id/status (with optimistic concurrency)
 * - /api/v1/hazards/public
 * - /api/v1/police/metrics
 * - Seeded with 1,000+ synthetic test records
 */

import http from 'http';
import { parse as parseUrl } from 'url';
import crypto from 'crypto';

const PORT = 8000;

// In-memory reports store seeded with 1,000+ synthetic records
const reports = [];
const idempotencyMap = new Map();

function generateId() {
  const hex = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `RG-2026-${hex}`;
}

// Seed 1,000 initial test reports to test pagination and large datasets
console.log('[Staging Server] Seeding 1,000 synthetic incident records...');
const categories = [
  'Signal jumping', 'Wrong-side driving', 'Rash or dangerous driving',
  'Potholes', 'Broken streetlights', 'Waterlogging', 'Open manholes'
];
const statuses = ['Pending', 'Under Review', 'Verified', 'Resolved'];

for (let i = 1; i <= 1000; i++) {
  const type = i % 2 === 0 ? 'hazard' : 'violation';
  const cat = categories[i % categories.length];
  const stat = statuses[i % statuses.length];
  reports.push({
    id: `RG-2026-SEED${String(i).padStart(4, '0')}`,
    type,
    category: cat,
    description: `Synthetic benchmark report #${i} for multi-user concurrency testing.`,
    location: `Sector ${i % 50}, Test Corridor, Metro Hub`,
    latitude: 13.0000 + (i % 100) * 0.001,
    longitude: 80.2000 + (i % 100) * 0.001,
    date: '2026-11-25 10:00',
    status: stat,
    severity: i % 5 === 0 ? 'Critical' : 'Medium',
    evidence_url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800',
    evidence_type: 'image',
    assigned_officer: stat !== 'Pending' ? 'Inspector R. Selvan' : null,
    officer_remarks: stat !== 'Pending' ? 'Corroborated in test run.' : null,
    is_public_approved: type === 'hazard' && ['Verified', 'Resolved'].includes(stat),
    version: 1,
  });
}
console.log(`[Staging Server] Successfully seeded ${reports.length} records.`);

function sendJson(res, statusCode, data) {
  const body = JSON.stringify(data);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Idempotency-Key, Authorization',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const parsed = parseUrl(req.url, true);
  const pathname = parsed.pathname;

  // Handle CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Idempotency-Key, Authorization',
    });
    return res.end();
  }

  // 1. Health check
  if (req.method === 'GET' && pathname === '/api/v1/health') {
    return sendJson(res, 200, {
      status: 'healthy',
      service: 'RoadGuard India Staging Load Target Server',
      reports_count: reports.length,
      timestamp: new Date().toISOString(),
    });
  }

  // 2. Public Hazards
  if (req.method === 'GET' && pathname === '/api/v1/hazards/public') {
    const approved = reports.filter(r => r.type === 'hazard' && r.is_public_approved).slice(0, 50);
    return sendJson(res, 200, approved);
  }

  // 3. Police Metrics
  if (req.method === 'GET' && pathname === '/api/v1/police/metrics') {
    return sendJson(res, 200, {
      total_reports: reports.length,
      pending_review: reports.filter(r => ['Pending', 'Under Review'].includes(r.status)).length,
      verified_violations: reports.filter(r => r.status === 'Verified' && r.type === 'violation').length,
      resolved_hazards: reports.filter(r => r.status === 'Resolved' && r.type === 'hazard').length,
      officer_desk: 'Traffic Division Staging Desk',
    });
  }

  // 4. Reports List (Paginated & Bounded)
  if (req.method === 'GET' && pathname === '/api/v1/reports') {
    const page = Math.max(1, parseInt(parsed.query.page) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(parsed.query.page_size) || 20));
    const type = parsed.query.type;
    const status = parsed.query.status;
    const minLat = parsed.query.min_lat ? parseFloat(parsed.query.min_lat) : null;
    const maxLat = parsed.query.max_lat ? parseFloat(parsed.query.max_lat) : null;

    let filtered = reports;
    if (type) filtered = filtered.filter(r => r.type === type);
    if (status) filtered = filtered.filter(r => r.status === status);
    if (minLat !== null && maxLat !== null) {
      filtered = filtered.filter(r => r.latitude >= minLat && r.latitude <= maxLat);
    }

    const total = filtered.length;
    const startIdx = (page - 1) * pageSize;
    const items = filtered.slice(startIdx, startIdx + pageSize);

    return sendJson(res, 200, {
      items,
      total,
      page,
      page_size: pageSize,
      has_more: startIdx + pageSize < total,
    });
  }

  // 5. Create Report (POST with Idempotency Key)
  if (req.method === 'POST' && pathname === '/api/v1/reports') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        const idempotencyKey = payload.idempotency_key || req.headers['x-idempotency-key'];

        // Idempotency check: return existing report without duplicate insertion
        if (idempotencyKey && idempotencyMap.has(idempotencyKey)) {
          return sendJson(res, 200, idempotencyMap.get(idempotencyKey));
        }

        const newId = generateId();
        const now = new Date();
        const timestampStr = `${now.toISOString().split('T')[0]} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        const newReport = {
          id: newId,
          type: payload.type || 'violation',
          category: payload.category || 'Other',
          description: payload.description || '',
          location: payload.location || 'Unknown Location',
          latitude: payload.latitude || 13.0827,
          longitude: payload.longitude || 80.2707,
          date: timestampStr,
          status: 'Pending',
          severity: payload.severity || 'Medium',
          evidence_url: payload.evidence_url || null,
          evidence_type: payload.evidence_type || 'image',
          assigned_officer: null,
          officer_remarks: null,
          is_public_approved: payload.type === 'hazard',
          version: 1,
        };

        reports.unshift(newReport);

        if (idempotencyKey) {
          idempotencyMap.set(idempotencyKey, newReport);
        }

        return sendJson(res, 201, newReport);
      } catch (err) {
        return sendJson(res, 400, { detail: 'Invalid JSON payload' });
      }
    });
    return;
  }

  // 6. Report Detail
  const detailMatch = pathname.match(/^\/api\/v1\/reports\/([A-Za-z0-9_-]+)$/);
  if (req.method === 'GET' && detailMatch) {
    const reportId = detailMatch[1];
    const report = reports.find(r => r.id === reportId);
    if (!report) return sendJson(res, 404, { detail: 'Report not found' });
    return sendJson(res, 200, report);
  }

  // 7. Update Report Status (PATCH with Optimistic Concurrency)
  const statusMatch = pathname.match(/^\/api\/v1\/reports\/([A-Za-z0-9_-]+)\/status$/);
  if (req.method === 'PATCH' && statusMatch) {
    const reportId = statusMatch[1];
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        const report = reports.find(r => r.id === reportId);
        if (!report) return sendJson(res, 404, { detail: 'Report not found' });

        const currentVersion = report.version || 1;
        if (payload.expected_version !== undefined && payload.expected_version !== currentVersion) {
          return sendJson(res, 409, {
            detail: `Conflict: Expected version ${payload.expected_version}, current is ${currentVersion}`,
          });
        }

        report.status = payload.status || report.status;
        report.version = currentVersion + 1;
        if (payload.officer_remarks) report.officer_remarks = payload.officer_remarks;
        if (payload.officer_name) report.assigned_officer = payload.officer_name;

        return sendJson(res, 200, report);
      } catch (err) {
        return sendJson(res, 400, { detail: 'Invalid payload' });
      }
    });
    return;
  }

  return sendJson(res, 404, { detail: 'Endpoint not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[Staging Server] Listening on http://127.0.0.1:${PORT}`);
});
