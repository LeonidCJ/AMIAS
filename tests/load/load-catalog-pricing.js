import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Trend } from 'k6/metrics';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const pricingDuration = new Trend('pricing_recalculate_duration', true);

export const options = {
  stages: [
    { duration: '15s', target: 15 },
    { duration: '45s', target: 30 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.99'],
  },
};

export function setup() {
  const res = http.get(`${BASE_URL}/master-data`);
  check(res, { 'setup master-data 200': (r) => r.status === 200 });
  const body = res.json() || {};
  return {
    cuts: (body.cuts || []).map((c) => c.id),
    zones: (body.printZones || []).map((z) => z.code || z.id),
  };
}

export default function (data) {
  group('Catalog & Master Parameters', () => {
    const productsRes = http.get(`${BASE_URL}/products`, { tags: { endpoint: 'products_list' } });
    check(productsRes, {
      'GET /products 200': (r) => r.status === 200,
      'products is array': (r) => Array.isArray(r.json()),
    });

    const masterRes = http.get(`${BASE_URL}/master-data`, { tags: { endpoint: 'master_data' } });
    check(masterRes, {
      'GET /master-data 200': (r) => r.status === 200,
      'master-data has printZones': (r) => Array.isArray(r.json('printZones')),
    });
  });

  group('Dynamic DTF Pricing Engine', () => {
    const cutId = data.cuts.length > 0 ? data.cuts[__ITER % data.cuts.length] : undefined;
    const zoneId = data.zones.length > 0 ? data.zones[__ITER % data.zones.length] : 'chest_a4';
    const qtyOptions = [1, 10, 25];
    const quantity = qtyOptions[__ITER % qtyOptions.length];

    const payload = JSON.stringify({
      ...(cutId ? { cutId } : {}),
      zoneId,
      quantity,
    });

    const priceRes = http.post(`${BASE_URL}/master-data/pricing/recalculate`, payload, {
      headers: { 'Content-Type': 'application/json' },
      tags: { endpoint: 'pricing_recalculate' },
    });
    pricingDuration.add(priceRes.timings.duration);

    check(priceRes, {
      'POST /master-data/pricing/recalculate 201/200': (r) => r.status === 200 || r.status === 201,
      'unitPrice computed > 0': (r) => Number(r.json('unitPrice')) > 0,
      'totalPrice consistent': (r) => Number(r.json('totalPrice')) >= Number(r.json('unitPrice')),
    });
  });

  sleep(0.5);
}

export function handleSummary(summary) {
  if (__ENV.EXPORT_SUMMARY === 'true') {
    return {
      'tests/load/results/load-catalog-pricing-summary.json': JSON.stringify(summary, null, 2),
    };
  }
  return {};
}
