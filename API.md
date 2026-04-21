# API Pública de Cúbica ERP — v1

> **Base URL:** `https://tudominio.com/api/v1`  
> **Formato:** JSON  
> **Autenticación:** JWT (API Key)

---

## Autenticación

Todas las rutas de la API requieren una **API Key** en la cabecera HTTP:

```
Authorization: Bearer <api_key>
```

Las API Keys se generan desde el panel **Administración → Integraciones API**.  
Cada integración tiene un nombre, descripción y permisos de módulo acotados.

### Estados de error de autenticación

| Código | Motivo |
|--------|--------|
| `401`  | Cabecera ausente, JWT inválido o integración revocada |
| `403`  | La integración no tiene permiso para el módulo solicitado |

---

## Permisos de módulo disponibles

Al crear una integración se seleccionan los módulos a los que tendrá acceso:

| Permiso        | Módulo habilitado      |
|----------------|------------------------|
| `clientes`     | Clientes y cotizaciones |
| `facturacion`  | Facturas emitidas      |
| `boletas`      | Boletas electrónicas   |
| `proyectos`    | Gestión de proyectos   |
| `inventario`   | Inventario / productos |
| `contabilidad` | Asientos contables     |
| `gastos`       | Compras y gastos       |
| `rrhh`         | Recursos humanos       |

---

## Endpoints

### `GET /api/v1`
Información de la integración autenticada.

**Respuesta**
```json
{
  "ok": true,
  "integracion": {
    "id": 1,
    "nombre": "Conector ERP externo",
    "permisos": ["clientes", "facturacion"]
  },
  "version": "v1"
}
```

---

### Clientes — requiere permiso `clientes`

#### `GET /api/v1/clientes`
Lista todos los clientes.

**Query params opcionales**
| Param | Tipo   | Descripción                        |
|-------|--------|------------------------------------|
| `q`   | string | Filtra por nombre o RUT (parcial) |

**Respuesta**
```json
{
  "ok": true,
  "total": 42,
  "data": [
    {
      "id": 1,
      "nombre": "Empresa ABC SpA",
      "rut": "76.123.456-7",
      "email": "contacto@abc.cl",
      "comuna": "Santiago",
      "tipo": "persona_juridica"
    }
  ]
}
```

#### `GET /api/v1/clientes/:id`
Detalle de un cliente.

**Respuesta exitosa:** `200` con el objeto cliente.  
**No encontrado:** `404 { "ok": false, "error": "Cliente no encontrado." }`

---

### Facturas — requiere permiso `facturacion`

#### `GET /api/v1/facturas`
Lista facturas emitidas.

**Query params opcionales**
| Param       | Tipo   | Valores posibles                     |
|-------------|--------|--------------------------------------|
| `estado`    | string | `pendiente`, `pagado`, `vencido`, `anulado` |
| `clienteId` | number | Filtra por ID de cliente             |

**Respuesta**
```json
{
  "ok": true,
  "total": 10,
  "data": [
    {
      "id": 100,
      "folio": 100,
      "estado": "pendiente",
      "fechaEmision": "2026-04-01",
      "fechaVencimiento": "2026-04-30",
      "clienteId": 1,
      "montoNeto": 100000,
      "montoIva": 19000,
      "montoTotal": 119000
    }
  ]
}
```

---

### Cotizaciones — requiere permiso `clientes`

#### `GET /api/v1/cotizaciones`
Lista cotizaciones comerciales.

**Query params opcionales**
| Param    | Tipo   | Valores posibles                            |
|----------|--------|---------------------------------------------|
| `estado` | string | `borrador`, `enviada`, `aceptada`, `rechazada` |

---

### Proyectos — requiere permiso `proyectos`

#### `GET /api/v1/proyectos`
Lista proyectos.

**Query params opcionales**
| Param    | Tipo   | Valores posibles               |
|----------|--------|--------------------------------|
| `estado` | string | `activo`, `completado`, `pausado` |

#### `GET /api/v1/proyectos/:id`
Detalle de un proyecto.

---

### Inventario — requiere permiso `inventario`

#### `GET /api/v1/inventario`
Lista productos / ítems de inventario.

**Query params opcionales**
| Param | Tipo   | Descripción                          |
|-------|--------|--------------------------------------|
| `q`   | string | Filtra por nombre o código SKU (parcial) |

---

### Gastos — requiere permiso `gastos`

#### `GET /api/v1/gastos`
Lista registros de gasto / compras.

**Query params opcionales**
| Param    | Tipo   | Valores posibles   |
|----------|--------|--------------------|
| `origen` | string | `manual`, `sii`    |

---

### Recursos Humanos — requiere permiso `rrhh`

Endpoints diseñados para integración con sistemas externos de control de asistencia (reloj biométrico, app móvil, etc.).

#### `GET /api/v1/rrhh/colaboradores`
Lista colaboradores activos.

**Query params opcionales**
| Param          | Tipo   | Descripción                                  |
|----------------|--------|----------------------------------------------|
| `q`            | string | Filtra por nombre completo o RUT (parcial)   |
| `departamento` | string | Filtra por departamento exacto               |

**Respuesta**
```json
{
  "ok": true,
  "total": 5,
  "data": [
    {
      "id": 1,
      "nombre": "María",
      "apellidoPaterno": "González",
      "apellidoMaterno": "Torres",
      "rut": "12.345.678-9",
      "cargo": "Analista",
      "departamento": "Contabilidad",
      "email": "maria.gonzalez@empresa.cl"
    }
  ]
}
```

#### `GET /api/v1/rrhh/colaboradores/:id`
Detalle completo de un colaborador.

---

#### `POST /api/v1/rrhh/asistencia`
Registra uno o múltiples eventos de asistencia desde un sistema externo.  
Soporta envío individual o masivo (batch).

**Body — registro individual**
```json
{
  "empleadoId": 1,
  "fecha": "2026-04-21",
  "tipo": "presente",
  "horasExtra": 0,
  "observaciones": "Ingreso 08:00 / Salida 17:00"
}
```

**Body — envío masivo (batch)**
```json
{
  "registros": [
    { "empleadoId": 1, "fecha": "2026-04-21", "tipo": "presente" },
    { "empleadoId": 2, "fecha": "2026-04-21", "tipo": "ausente" },
    { "empleadoId": 3, "fecha": "2026-04-21", "tipo": "trabajo_fin_de_semana", "horasExtra": 2 }
  ]
}
```

**Tipos de asistencia válidos**
| Tipo                     | Descripción                                               |
|--------------------------|-----------------------------------------------------------|
| `presente`               | Día hábil trabajado (lunes a viernes)                     |
| `ausente`                | Inasistencia sin justificación                            |
| `licencia_medica`        | Licencia médica (COMPIN / mutualidad)                     |
| `vacaciones`             | Vacaciones legales (art. 67 CT)                           |
| `feriado`                | Feriado irrenunciable o festivo nacional                  |
| `permiso`                | Permiso autorizado con o sin goce de sueldo               |
| `trabajo_fin_de_semana`  | Trabajo en sábado/domingo con pacto expreso (art. 38 CT)  |

**Respuesta exitosa**
```json
{
  "ok": true,
  "guardados": [
    { "empleadoId": 1, "fecha": "2026-04-21", "tipo": "presente" }
  ],
  "errores": []
}
```

**Respuesta con errores parciales (HTTP 200)**
```json
{
  "ok": false,
  "guardados": [
    { "empleadoId": 1, "fecha": "2026-04-21", "tipo": "presente" }
  ],
  "errores": [
    { "empleadoId": 99, "fecha": "2026-04-21", "error": "Empleado con id 99 no encontrado" }
  ]
}
```

> Si **todos** los registros fallan → HTTP `422`. Si al menos uno se guarda → HTTP `200` con errores parciales.

---

#### `GET /api/v1/rrhh/asistencia`
Consulta registros de asistencia.

**Query params opcionales**
| Param        | Tipo   | Descripción                               |
|--------------|--------|-------------------------------------------|
| `empleadoId` | number | Filtra por colaborador                    |
| `periodo`    | string | Período en formato `AAAAMM` (ej: `202604`)|

---

## Códigos de respuesta HTTP

| Código | Significado                              |
|--------|------------------------------------------|
| `200`  | OK                                       |
| `401`  | No autorizado (API Key inválida/revocada)|
| `403`  | Permiso insuficiente para el módulo      |
| `404`  | Recurso no encontrado                    |
| `422`  | Todos los registros del batch fallaron   |
| `500`  | Error interno del servidor               |

---

## Ejemplo de integración (cURL)

```bash
# Obtener lista de clientes
curl https://tudominio.com/api/v1/clientes \
  -H "Authorization: Bearer eyJhbGci..."

# Obtener facturas pendientes de un cliente
curl "https://tudominio.com/api/v1/facturas?estado=pendiente&clienteId=1" \
  -H "Authorization: Bearer eyJhbGci..."
```

---

## Gestión de API Keys

| Acción       | Descripción                                                        |
|--------------|--------------------------------------------------------------------|
| **Crear**    | Genera una nueva integración con un JWT de API Key sin expiración |
| **Regenerar**| Emite un nuevo JWT, invalidando el anterior automáticamente       |
| **Revocar**  | Deshabilita la integración (HTTP 401 en todos los endpoints)      |
| **Eliminar** | Borra permanentemente la integración                              |

Las API Keys **no tienen fecha de expiración** y se revocan únicamente desde el panel de administración.
