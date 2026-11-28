import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const serverErrors = new Counter('server_5xx_errors');
const orderCollisions = new Counter('order_number_collisions');

export const options = {
  stages: [
    { duration: '10s', target: 10 },
    { duration: '25s', target: 35 },
    { duration: '20s', target: 50 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.01'],
    server_5xx_errors: ['count==0'],
    order_number_collisions: ['count==0'],
  },
};

export function setup() {
  let token = __ENV.AUTH_TOKEN || '';
  if (!token) {
    const email = `k6_stress_${Date.now()}@amias.test`;
    const password = __ENV.K6_TEST_PASSWORD || 'AmiasLoadTest2026!';
    http.post(
      `${BASE_URL}/auth/register`,
      JSON.stringify({ email, password, customerName: 'QA Stress Runner', customerPhone: '+51999999999' }),
      { headers: { 'Content-Type': 'application/json' } },
    );
    const loginRes = http.post(
      `${BASE_URL}/auth/login`,
      JSON.stringify({ email, password }),
      { headers: { 'Content-Type': 'application/json' } },
    );
    check(loginRes, { 'setup login ok': (r) => r.status === 200 || r.status === 201 });
    token = loginRes.json('accessToken') || '';
  }

  const masterRes = http.get(`${BASE_URL}/master-data`);
  const master = masterRes.json() || {};
  return {
    token,
    cutId: master.cuts?.[0]?.id,
    colorId: master.colors?.[0]?.id,
    sizeId: master.sizes?.[0]?.id,
    zoneId: master.printZones?.[0]?.code || 'chest_a4',
  };
}

export default function (data) {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${data.token}`,
  };

  const orderPayload = JSON.stringify({
    customerName: `Cliente k6 VU${__VU}`,
    customerPhone: '+51987654321',
    items: [
      {
        isCustomDtf: true,
        cutId: data.cutId,
        colorId: data.colorId,
        sizeId: data.sizeId,
        zoneId: data.zoneId,
        quantity: 1,
        customPlacement: {
          side: 'FRONT',
          x: 50,
          y: 45,
          scale: 0.9,
          rotation: 0,
        },
      },
    ],
  });

  const checkoutRes = http.post(`${BASE_URL}/orders/checkout`, orderPayload, {
    headers,
    tags: { endpoint: 'orders_checkout' },
  });

  if (checkoutRes.status >= 500) {
    serverErrors.add(1);
  }
  if (checkoutRes.status === 409) {
    orderCollisions.add(1);
  }

  check(checkoutRes, {
    'POST /orders/checkout 201': (r) => r.status === 201,
    'orderNumber assigned': (r) => String(r.json('order.orderNumber') || '').startsWith('#ORD-'),
    'server calculated totalAmount > 0': (r) => Number(r.json('order.totalAmount')) > 0,
  });

  if (__ENV.STRESS_STOCK_READ === 'true' && __ENV.ADMIN_TOKEN) {
    const stockRes = http.get(`${BASE_URL}/inventory/stocks`, {
      headers: { Authorization: `Bearer ${__ENV.ADMIN_TOKEN}` },
      tags: { endpoint: 'inventory_stocks_stress' },
    });
    if (stockRes.status >= 500) serverErrors.add(1);
    check(stockRes, { 'stock read 200': (r) => r.status === 200 });
  }

  sleep(0.4);
}

export function handleSummary(summary) {
  if (__ENV.EXPORT_SUMMARY === 'true') {
    return {
      'tests/load/results/stress-inventory-orders-summary.json': JSON.stringify(summary, null, 2),
    };
  }
  return {};
}
