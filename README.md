# Limpia Node Modules

Aplicación de consola para buscar y eliminar recursivamente todas las carpetas `node_modules` dentro de un directorio en Windows.

## Requisitos

- Node.js (versión 12 o superior)

## Instalación

No requiere instalación de dependencias adicionales, solo Node.js.

## Uso

```bash
node index.js <ruta-de-carpeta>
```

### Ejemplos

```bash
# Limpiar node_modules en una carpeta específica
node index.js C:\Users\Usuario\Proyectos

# Limpiar node_modules en el directorio actual
node index.js .

# Limpiar node_modules en una ruta relativa
node index.js ..\mi-proyecto
```

## Características

- ✅ Búsqueda recursiva de todas las carpetas `node_modules`
- ✅ Muestra el tamaño de cada carpeta encontrada
- ✅ Calcula el espacio total que se liberará
- ✅ Solicita confirmación antes de eliminar
- ✅ Muestra el progreso durante la eliminación
- ✅ Manejo de errores robusto

## Notas

- La aplicación busca recursivamente en todos los subdirectorios
- Se omiten automáticamente directorios como `.git`, `.svn`, `.hg` para mejorar el rendimiento
- Se requiere confirmación antes de eliminar las carpetas
- Las carpetas se eliminan de forma permanente (no se pueden recuperar)

## Advertencia

⚠️ **Esta operación es irreversible**. Asegúrate de tener respaldos si es necesario antes de ejecutar la aplicación.

