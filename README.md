# API de Cobros Automáticos

Servicio REST en Node.js + TypeScript para gestionar clientes, cobros y auditoría de procesamiento.

## Requisitos

- Node.js 20+
- PostgreSQL 14+

## Variables de entorno

Crear archivo `.env` en la raíz:

```env
PORT=3000
API_TOKEN=supersecreto

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=cobros_db
```

## Estructura de base de datos

```sql
CREATE TABLE clientes (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  dpi VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(255),
  telefono VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cobros (
  id SERIAL PRIMARY KEY,
  cliente_id INTEGER REFERENCES clientes(id),
  monto NUMERIC(10,2) NOT NULL,
  moneda VARCHAR(10) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'PENDIENTE',
  fecha_creacion TIMESTAMP DEFAULT NOW(),
  fecha_proceso TIMESTAMP,
  referencia_externa VARCHAR(255)
);

CREATE TABLE auditoria (
  id SERIAL PRIMARY KEY,
  evento VARCHAR(100) NOT NULL,
  resumen_payload JSONB,
  fecha TIMESTAMP DEFAULT NOW(),
  usuario_sistema VARCHAR(100)
);
```

## Ejecutar proyecto

```bash
npm install
npm run dev
```

Compilar:

```bash
npm run build
```

## Seguridad (token por header)

Todos los endpoints requieren:

`Authorization: Bearer <API_TOKEN>`

Si falta o no coincide, responde `401`.

## Endpoints

Base URL local: `http://localhost:3000`

### 1) Crear cliente

`POST /clientes`

```bash
curl -X POST http://localhost:3000/clientes \
  -H "Authorization: Bearer supersecreto" \
  -H "Content-Type: application/json" \
  -d '{
    "nombre":"Juan Pérez",
    "dpi":"1234567890101",
    "email":"juan@correo.com",
    "telefono":"5555-5555"
  }'
```

Reglas:
- DPI único (`400` si ya existe).

### 2) Registrar cobro

`POST /cobros`

```bash
curl -X POST http://localhost:3000/cobros \
  -H "Authorization: Bearer supersecreto" \
  -H "Content-Type: application/json" \
  -d '{
    "cliente_id":1,
    "monto":500,
    "moneda":"GTQ",
    "referencia_externa":"COBRO-001"
  }'
```

Reglas:
- `monto > 0` (`400` si no cumple).
- cliente debe existir (`404` si no existe).
- estado inicial `PENDIENTE`.

### 3) Procesar cobro individual

`POST /cobros/{id}/procesar`

```bash
curl -X POST http://localhost:3000/cobros/1/procesar \
  -H "Authorization: Bearer supersecreto"
```

Reglas:
- `monto <= 1000` -> `PROCESADO`
- `monto > 1000` -> `FALLIDO`
- registra evento en `auditoria`.
- idempotente: si no está `PENDIENTE`, no reprocesa.

### 4) Procesar lote

`POST /cobros/lotes/procesar`

```bash
curl -X POST http://localhost:3000/cobros/lotes/procesar \
  -H "Authorization: Bearer supersecreto" \
  -H "Content-Type: application/json" \
  -d '{"ids":[1,2,3]}'
```

Respuesta ejemplo:

```json
{
  "total": 3,
  "procesados": 2,
  "fallidos": 1
}
```

### 5) Consultar cobros por cliente

`GET /clientes/{id}/cobros?estado=&desde=&hasta=`

```bash
curl "http://localhost:3000/clientes/1/cobros?estado=PROCESADO&desde=2026-01-01&hasta=2026-12-31" \
  -H "Authorization: Bearer supersecreto"
```

## Manejo de errores

Formato general:

```json
{
  "message": "mensaje de error"
}
```

Casos comunes:
- `400` validación de entrada (incluye errores de `zod`).
- `401` token faltante o inválido.
- `404` recurso no encontrado o ruta no existente.
- `500` error interno.

## Logs

Se registra por request: método, URL y body mediante `pino`.

## Pruebas unitarias

Ejecutar:

```bash
npm test
```

Cobertura mínima incluida:
- `cliente.service`: validación de DPI único.
- `cobro.service`: validación de monto, cliente existente, reglas de procesamiento, idempotencia y resumen por lote.

## Decisiones técnicas y trade-offs

- Arquitectura por módulos (`clientes`, `cobros`, `auditoria`) para separar responsabilidades.
- Validación de payload con `zod` para respuestas de error más claras.
- Persistencia en PostgreSQL por consistencia relacional y facilidad de consultas por filtros.
- Idempotencia implementada en servicio de cobros para evitar reprocesamiento.
- Trade-off: procesamiento por lote es secuencial (simple y predecible). Para alto volumen puede mejorarse con procesamiento concurrente controlado y transacciones por lote.
