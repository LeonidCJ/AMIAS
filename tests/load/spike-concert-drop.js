import http from 'k6/http';
import { check, group, sleep } from 'k6';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const ADMIN_TOKEN = __ENV.ADMIN_TOKEN || '';

export const options = {
  stages: [
    { duration: '10s', target: 5 },
    { duration: '5s', target: 80 }, // Pico repentino de drop de concierto
    { duration: '30s', target: 80 },
    { duration: '10s', target: 5 },
    { duration: '5s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
};

export function setup() {
  const masterRes = http.get(`${BASE_URL}/master-data`);
  const body = masterRes.json() || {};
  return {
    cutId: body.cuts?.[0]?.id,
    zoneId: body.printZones?.[0]?.code || 'chest_a4',
  };
}

export default function (data) {
  group('Concert Drop Traffic Burst', () => {
    const [eventsRes, productsRes, bestRes] = http.batch([
      ['GET', `${BASE_URL}/concert-events`, null, { tags: { endpoint: 'concert_events' } }],
      ['GET', `${BASE_URL}/products`, null, { tags: { endpoint: 'products' } }],
      ['GET', `${BASE_URL}/products/best-sellers?limit=3`, null, { tags: { endpoint: 'best_sellers' } }],
    ]);

    check(eventsRes, { 'events 200': (r) => r.status === 200 });
    check(productsRes, { 'products 200': (r) => r.status === 200 });
    check(bestRes, { 'best-sellers 200': (r) => r.status === 200 });

    const quoteRes = http.post(
      `${BASE_URL}/master-data/pricing/recalculate`,
      JSON.stringify({ ...(data.cutId ? { cutId: data.cutId } : {}), zoneId: data.zoneId, quantity: 2 }),
      {
        headers: { 'Content-Type': 'application/json' },
        tags: { endpoint: 'drop_quote' },
      },
    );
    check(quoteRes, {
      'quote ok': (r) => r.status === 200 || r.status === 201,
    });

    if (ADMIN_TOKEN) {
      const stockRes = http.get(`${BASE_URL}/inventory/stocks`, {
        headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
        tags: { endpoint: 'inventory_stocks' },
      });
      check(stockRes, {
        'inventory stocks 200': (r) => r.status === 200 && Array.isArray(r.json('stocks')),
      });
    }
  });

  sleep(0.3);
}

export function handleSummary(summary) {
  if (__ENV.EXPORT_SUMMARY === 'true') {
    return {
      'tests/load/results/spike-concert-drop-summary.json': JSON.stringify(summary, null, 2),
    };
  }
  return {};
}
