---
name: release-flow
description: 'Analiza cambios, versiona con SemVer, actualiza CHANGELOG.md y sincroniza ramas development → main. Usar cuando el usuario diga "release", "@release" o "inicia el despliegue".'
argument-hint: 'Opcional: descripción corta del release (ej. "agrega módulo de facturación")'
---

# Release & Deployment Manager

## Cuándo usar
- El usuario dice `@release`, "inicia el despliegue" o "hacer release"
- Se necesita cerrar un ciclo de desarrollo y subir a producción

## Procedimiento

### 1. Analizar cambios
```bash
git diff main...HEAD --stat
git log main...HEAD --oneline
```
Clasificar según SemVer:
| Tipo | Bump | Ejemplos |
|------|------|---------|
| Breaking change | **Major** | eliminar ruta, cambiar schema incompatible |
| Nueva funcionalidad | **Minor** | nueva ruta, nuevo módulo |
| Bugfix / docs / refactor | **Patch** | corrección de bug, mejora menor |
| Solo docs/formato | **None** | no incrementar versión |

### 2. Actualizar documentación
- **Siempre:** editar [`CHANGELOG.md`](../../../CHANGELOG.md) — añadir sección `## [X.Y.Z] - YYYY-MM-DD` con los cambios agrupados en `### Added`, `### Fixed`, `### Changed`.
- **Solo si cambia configuración/instalación:** editar [`README.md`](../../../README.md).
- Actualizar `"version"` en [`package.json`](../../../package.json).

### 3. Proponer mensaje de commit
Usar Conventional Commits:
```
feat: descripción        # Minor
fix: descripción         # Patch
feat!: descripción       # Major (breaking)
docs: descripción        # None
chore: descripción       # None
```

### 4. Git sync — **pedir confirmación antes de cada paso**
```bash
git add .
git commit -m "<mensaje>"
git push origin development

git checkout main
git merge development --no-ff -m "chore: release vX.Y.Z"
git push origin main
git checkout development
```

## Restricciones
- Nunca hacer merge a `main` si hay errores conocidos sin resolver.
- No incrementar versión si los cambios son solo de documentación interna.
- No usar `git push --force` en ninguna rama.
