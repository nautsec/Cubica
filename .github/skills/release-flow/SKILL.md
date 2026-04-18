---
name: release-flow
description: 'Analiza cambios, versiona con SemVer, actualiza CHANGELOG.md y sincroniza ramas development → main. Usar cuando el usuario diga "release", "@release" o "inicia el despliegue".'
argument-hint: 'Opcional: descripción corta del release (ej. "agrega módulo de facturación")'
---

# Release & Deployment Manager (Optimized)

## Cuándo usar
- El usuario solicita expresamente un despliegue o release (`@release`).
- Se ha completado un ciclo de desarrollo y los cambios en `development` están listos para producción.

## Procedimiento

### 1. Validación de Pre-vuelo
- **Sincronización:** Ejecutar `git pull origin development` para asegurar que trabajas con lo último.
- **Estado Limpio:** Verificar que no haya cambios locales sin commitear (`git status`).
- **Pruebas:** (Opcional pero recomendado) Ejecutar el suite de tests y confirmar que pasan al 100%.

### 2. Analizar cambios y determinar SemVer
- Revisar logs y diferencias:
  ```bash
  git diff main...HEAD --stat
  git log main...HEAD --oneline
  ```
- Clasificar cambios según SemVer:
| Tipo | Bump | Ejemplos |
|------|------|---------|
| Breaking change | **Major** | Cambios incompletos de API o Schemas |
| Nueva funcionalidad | **Minor** | nuevos modulos o features retrocompatibles |
| Bugfix / docs / refactor | **Patch** | corrección de errores, mejora internas |
| Solo docs/formato | **None** | cambios sin impacto funcional |

### 3. Actualizar documentación
- **Leer version actual:** Consultar campo `version` en `package.json` o equivalente.
- **Incrementar:** Actualizar `package.json` con la nueva version.
- **CHANGELOG.md:** Agregar sección `## [X.Y.Z] - YYYY-MM-DD` siguiendo el estandar de Keep a Changelog, listando cambios relevantes.

### 4. Proponer mensaje de commit
Usar **Conventional Commits**:
```
feat: descripción        # Minor
fix: descripción         # Patch
feat!: descripción       # Major (breaking)
docs: descripción        # None
chore: descripción       # None
```

### 5. Git sync — **pedir confirmación antes de cada paso**
```bash
# Sincronizar con desarrollo.
git add .
git commit -m "chore: release vX.Y.Z"
git push origin development

# Merge a main y Etiquetado
git checkout main
git merge development --no-ff -m "merge: release vX.Y.Z"
git tag -a vX.Y.Z -m "Release vX.Y.Z"
git push origin main --tags

# Volver a desarrollo
git checkout development
```

## Restricciones
- **No force:** Prohibido usar `git push --force`.
- **No bugs:** No realizar el merge si existen errores conocidos o tests fallidos.
- **Integridad:** Nunca incrementar la version si los cambios son puramente esteticos o de domentación interna que no afecta al software.
