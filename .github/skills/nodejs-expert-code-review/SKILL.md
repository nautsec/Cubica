---
name: nodejs-expert-code-review
description: Review and audit Node.js applications using ESM6, Sequelize, and PostgreSQL. Focuses on Hexagonal Architecture, DDD patterns, MVC with EJS, and identifying common bugs in vanilla JavaScript environments.
---

# Node.js Expert Code Review (ESM6/Sequelize/Hexagonal)

Guía exhaustiva para la revisión de código y detección de vulnerabilidades en servicios backend construidos con el stack Express, Sequelize y PostgreSQL, bajo patrones de arquitectura limpia y renderizado del lado del servidor (SSR).

## Core Principles

* **ESM6 Nativo**: Uso estricto de `import/export`, sin `require` y con extensiones `.js` explícitas.
* **Separación de Preocupaciones**: Desacoplamiento total entre el Dominio (Lógica) y la Infraestructura (Base de Datos/Express).
* **Integridad de Datos**: Uso de transacciones y validaciones de dominio para evitar estados inconsistentes.

## Arquitectura de Referencia (Hexagonal + MVC)

Para detectar bugs de diseño, el revisor debe verificar que el flujo de dependencias sea:
`Interface (Controllers/EJS) -> Application (Use Cases) -> Domain (Entities) <- Infrastructure (Repositories/Sequelize)`.



### Estructura de Carpetas Estándar
```text
src/
├── domain/            # Clases puras (Entities), Value Objects y "Interfaces" (contratos)
├── application/       # Casos de uso. Orquestan la lógica sin conocer la DB
├── infrastructure/    # Implementaciones técnicas
│   ├── database/      # Modelos de Sequelize y configuración de Postgres
│   └── repositories/  # Clases que implementan los contratos del dominio usando Sequelize
└── interface/         # Capa de entrada/salida
    ├── http/          # Rutas y Controladores de Express
    └── views/         # Plantillas EJS y lógica de presentación