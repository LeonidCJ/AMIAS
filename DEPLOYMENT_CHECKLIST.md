# Checklist de Salida a Producción — AMIAS Textile Studio

Guía operativa para desplegar el monorepo en **Render** (Backend NestJS + PostgreSQL), **Vercel** (Frontend Next.js) y **Cloudinary** (almacenamiento seguro de imágenes y artes DTF).

---

## 1. Pre-Despliegue (Configuración de Secretos y Base de Datos)

### Backend (Render Web Service)
- [ ] Crear base de datos PostgreSQL gestionada en Render y copiar `DATABASE_URL` agregando pooling si corresponde:
  `?schema=public&connection_limit=15&pool_timeout=20`
- [ ] Configurar todas las variables de [backend/.env.example](backend/.env.example):
  - [ ] `NODE_ENV=production`
  - [ ] `JWT_ACCESS_SECRET` y `JWT_REFRESH_SECRET` aleatorios distintos (>= 32 caracteres).
  - [ ] `TOTP_ENCRYPTION_KEY` y `ART_SIGNING_SECRET` (>= 32 caracteres).
  - [ ] `CORS_ORIGINS="https://tu-dominio.vercel.app"` (sin `*` ni barra final).
  - [ ] `BACKEND_PUBLIC_URL="https://tu-backend.onrender.com"`
  - [ ] `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET`.
- [ ] Confirmar **Health Check Path** = `/health` en Render (`render.yaml` ya lo declara).
- [ ] Si la base de datos ya existía previamente por `prisma db push`, marcar la migración inicial una única vez antes del primer deploy:
  ```bash
  npx prisma migrate resolve --applied 20261128000000_init
  ```
- [ ] En base de datos nueva o posteriores cambios de esquema (incluyendo `20261129120000_events_gallery_cuts` y `20261129180000_product_variants_order_cut`), usar exclusivamente:
  ```bash
  npx prisma migrate deploy
  ```

### Frontend (Vercel)
- [ ] Seleccionar `Root Directory = frontend` en Vercel.
- [ ] Configurar las variables de [frontend/.env.example](frontend/.env.example):
  - [ ] `NEXT_PUBLIC_API_URL="https://tu-backend.onrender.com"`
  - [ ] `NEXT_PUBLIC_WHATSAPP_NUMBER="51..."`
- [ ] Verificar que **NINGÚN** secreto (`CLOUDINARY_API_SECRET`, `JWT_*`, `DATABASE_URL`) exista en Vercel.

### GitHub Actions (`.github/workflows/ci-cd.yml`)
- [ ] Configurar secretos opcionales de despliegue automático en GitHub (`Settings -> Secrets and variables -> Actions`):
  - `PRODUCTION_DATABASE_URL` (para `prisma migrate deploy`)
  - `RENDER_DEPLOY_HOOK_URL`
  - `VERCEL_DEPLOY_HOOK_URL`

---

## 2. Smoke Tests Post-Despliegue

Ejecutar en orden justo después de completar el despliegue en Render + Vercel:

1. **Healthcheck de Servidor y PostgreSQL:**
   ```bash
   curl -i https://tu-backend.onrender.com/health
   ```
   - Esperado: `HTTP 200`, `"status": "ok"`, `"database": "up"`, `"cloudinaryConfigured": true`.

2. **Login Administrativo y Refresh HttpOnly Cross-Site:**
   - Iniciar sesión en `/login` con usuario `ADMIN` (y 2FA si aplica).
   - Recargar la página y comprobar en DevTools -> Network que `POST /auth/refresh` devuelve `200/201` con cookie `SameSite=None; Secure; HttpOnly`.
   - Verificar que un usuario `CLIENT` que llama a `GET /inventory/stocks` o `POST /master-data/cuts` recibe `HTTP 403 Forbidden`.

3. **CRUD de Catálogo Maestro + Sincronización SKU:**
   - En `/admin/production -> Parámetros Textiles`, crear una silueta temporal (`Test QA`), comprobar que aparece en inventario/personalizador y luego eliminarla para verificar borrado limpio sin bloqueo por stock en `0`.

4. **Cotización Dinámica DTF y Validación Autoritativa:**
   - Abrir `/custom`, cambiar silueta, color, talla y zona (`pocket_10x10`, `chest_a4`, `back_a3`) y verificar que `POST /master-data/pricing/recalculate` responde `< 500ms`.
   - Validar que un intento de modificar manualmente `unitPrice` desde el cliente no altera el `totalAmount` calculado por `POST /orders/checkout`.

5. **Subida Segura y Sanitización SVG -> Cloudinary:**
   - Subir un `.png` y un `.svg` vía `POST /media/dtf-artwork` (o desde `/custom` + checkout) y confirmar:
     - Un archivo falso `.png` con texto plano devuelve `HTTP 400` (validación Magic Bytes).
     - Un `.svg` con `<script>`/`<foreignObject>`/`onload` queda rechazado o sanitizado sin etiquetas peligrosas.
     - En Cloudinary aparecen los recursos dentro de `amias/dtf-arts` (`type: private`) y `amias/receipts`.

6. **Registro de Orden, Comprobante y Cola de Taller (Catálogo vs. DTF):**
   - Completar checkout en `/checkout` con comprobante válido; verificar que la orden queda persistida en PostgreSQL (`PENDING_PAYMENT`) antes de pulsar el botón de WhatsApp.
   - Confirmar pago de un pedido **DTF personalizado** (`CONFIRMED -> IN_CUTTING -> DTF_PRINTING -> READY -> COMPLETED`) y comprobar que muestra seguimiento de 4 etapas en `/profile`.
   - Confirmar pago de un pedido **100% de catálogo** (`CONFIRMED -> READY -> COMPLETED`) y comprobar que descuenta stock exacto por `(cutId, colorId, sizeId)` sin mostrar etapas de corte/DTF en `/profile`, notificando solo al despachar.

7. **Eventos Especiales, Variantes Multi-Corte/Color, Guía de Tallas, WhatsApp y Galería de Entregas:**
   - En `/admin/production -> Conciertos y Eventos`, crear un evento `SPECIAL_EVENT` (sin recinto/aforo) y verificar su aparición en `/catalog` bajo **Eventos Especiales**; crear un concierto con **Otro recinto (especificar)**.
   - En `/admin/production -> Catálogo`, registrar una prenda con múltiples cortes (`Boxy Fit`, `Oversize`, `Regular`) y múltiples colores con imagen por color al mismo precio; verificar cambio de foto por color y guía de tallas deslizable en `/catalog/[id]` y `/about`.
   - En `/admin/production -> Entregas`, subir una foto de despacho (Cloudinary `amias/deliveries`) y confirmar que aparece en **«Nuestros pedidos en acción»** en `/`, junto al botón flotante de WhatsApp.

---

## 3. Respaldo y Restauración de PostgreSQL (Render)

### Backup manual antes de migraciones críticas
```bash
pg_dump "$PRODUCTION_DATABASE_URL" --format=custom --no-owner --no-acl -f "amias_backup_$(date +%Y%m%d_%H%M%S).dump"
```

### Restauración verificada (en base staging/recuperación)
```bash
pg_restore --clean --if-exists --no-owner --no-acl -d "$TARGET_DATABASE_URL" amias_backup_YYYYMMDD_HHMMSS.dump
```

- En planes pagos de Render PostgreSQL, validar que los **Automated Backups** diarios estén activos y probar una restauración mensual sobre base staging antes de presentar auditoría final.
