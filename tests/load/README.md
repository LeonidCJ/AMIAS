# Pruebas de Carga, Picos y Estrés — AMIAS Textile Studio (k6)

Suite de rendimiento ejecutable con **Grafana k6** contra entornos locales o staging para validar latencia (`p95 < 500ms`, `p99 < 1000ms`), tasa de fallo (`< 1%`) y consistencia transaccional ante concurrencia.

## Prerrequisitos

1. Tener **k6** instalado (`winget install k6`, `brew install k6` o Docker `grafana/k6`).
2. En pruebas intensivas desde una sola IP local/staging, iniciar el backend ampliando temporalmente los límites de `@nestjs/throttler` para no confundir bloqueos `HTTP 429` sintéticos con fallos de base de datos:
   ```bash
   THROTTLE_GLOBAL_LIMIT=5000 THROTTLE_PRICING_LIMIT=5000 THROTTLE_CHECKOUT_LIMIT=5000 pnpm --filter amias-backend start:prod
   ```
3. Crear la carpeta de resultados si se exportan reportes JSON:
   ```bash
   mkdir -p tests/load/results
   ```

## Comandos de Ejecución

### 1. Carga sostenida — Catálogos y Motor Dinámico DTF (`load-catalog-pricing.js`)
```bash
k6 run -e BASE_URL=http://localhost:3000 -e EXPORT_SUMMARY=true tests/load/load-catalog-pricing.js
```

### 2. Pico repentino — Lanzamiento de Merch de Concierto (`spike-concert-drop.js`)
```bash
k6 run -e BASE_URL=http://localhost:3000 -e ADMIN_TOKEN="<JWT_ADMIN>" -e EXPORT_SUMMARY=true tests/load/spike-concert-drop.js
```
*(Si no pasas `ADMIN_TOKEN`, ejecuta las consultas públicas de cartelera, catálogo, best-sellers y cotización DTF sin fallar en `/inventory/stocks`.)*

### 3. Estrés y Concurrencia — Órdenes e Inventario (`stress-inventory-orders.js`)
```bash
k6 run -e BASE_URL=http://localhost:3000 -e EXPORT_SUMMARY=true tests/load/stress-inventory-orders.js
```
Para probar en paralelo lectura de inventario bajo estrés de órdenes:
```bash
k6 run -e BASE_URL=http://localhost:3000 -e ADMIN_TOKEN="<JWT_ADMIN>" -e STRESS_STOCK_READ=true -e EXPORT_SUMMARY=true tests/load/stress-inventory-orders.js
```

## Exportación de Evidencias (JSON y Reporte HTML)

Exportar métricas crudas + resumen técnico con `--summary-export` y `--out json`:
```bash
k6 run --out json=tests/load/results/raw-metrics.json --summary-export=tests/load/results/k6-summary.json tests/load/load-catalog-pricing.js
```

Generar reporte HTML offline con `k6-reporter` o reporte web integrado (`K6_WEB_DASHBOARD`):
```bash
K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=tests/load/results/report.html k6 run tests/load/spike-concert-drop.js
```

## Umbrales Configurados (SLA)

| Métrica | Umbral | Propósito |
| :--- | :--- | :--- |
| `http_req_duration` | `p(95) < 500ms`, `p(99) < 1000ms` | Garantizar experiencia fluida en cotizador y checkout. |
| `http_req_failed` | `rate < 0.01` | Menos de 1% de respuestas fallidas. |
| `server_5xx_errors` | `count == 0` | Cero caídas internas de NestJS/PostgreSQL bajo estrés. |
| `order_number_collisions` | `count == 0` | Verificar unicidad de `#ORD-XXXX` con `pg_advisory_xact_lock`. |

## Optimización de PostgreSQL, Índices Prisma y Connection Pooling

1. **Índices aplicados en `backend/prisma/schema.prisma`:**
   - `products`: `@@index([isActive, concertEventId])` y `@@index([cutId])` para acelerar `GET /products` y cierres de snapshots.
   - `orders`: `@@index([status, createdAt])` y `@@index([userId, createdAt])` para cola de taller e historial de clientes.
   - `order_items`: `@@index([orderId])` y `@@index([productId])`.
   - `inventory_stocks` e `inventory_batch_items`: índices por `[colorId]`, `[quantity]` y `[cutId, colorId, sizeId]`.
2. **Connection Pooling en Render/PostgreSQL:**
   - Añadir parámetros de pool a `DATABASE_URL` según el plan de PostgreSQL en Render (evitando agotar `max_connections` bajo concurrencia):
     ```text
     DATABASE_URL="postgresql://user:pass@host:5432/amias_db?schema=public&connection_limit=15&pool_timeout=20"
     ```
   - Si se conecta detrás de PgBouncer en producción, incluir `?pgbouncer=true&connection_limit=15`.
