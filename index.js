const fs = require('fs');
const path = require('path');

/**
 * Busca recursivamente todas las carpetas node_modules en un directorio
 * @param {string} dir - Directorio donde buscar
 * @param {string[]} nodeModulesPaths - Array para almacenar las rutas encontradas
 * @returns {string[]} - Array con todas las rutas de node_modules encontradas
 */
function findNodeModules(dir, nodeModulesPaths = []) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      // Si encontramos una carpeta node_modules, la agregamos a la lista
      if (entry.isDirectory() && entry.name === 'node_modules') {
        nodeModulesPaths.push(fullPath);
        // No buscamos dentro de node_modules para evitar búsquedas innecesarias
        continue;
      }
      
      // Si es un directorio y no es node_modules, buscamos recursivamente
      if (entry.isDirectory()) {
        // Evitamos buscar en directorios comunes que no necesitamos
        const skipDirs = ['.git', '.svn', '.hg', 'node_modules'];
        if (!skipDirs.includes(entry.name)) {
          findNodeModules(fullPath, nodeModulesPaths);
        }
      }
    }
  } catch (error) {
    // Ignoramos errores de permisos u otros errores de lectura
    console.error(`Error al leer el directorio ${dir}:`, error.message);
  }
  
  return nodeModulesPaths;
}

/**
 * Elimina un directorio de forma recursiva
 * @param {string} dirPath - Ruta del directorio a eliminar
 * @returns {boolean} - true si se eliminó correctamente, false en caso contrario
 */
function deleteDirectory(dirPath) {
  try {
    if (fs.existsSync(dirPath)) {
      fs.rmSync(dirPath, { recursive: true, force: true });
      return true;
    }
    return false;
  } catch (error) {
    console.error(`Error al eliminar ${dirPath}:`, error.message);
    return false;
  }
}

/**
 * Obtiene el tamaño de un directorio en bytes
 * @param {string} dirPath - Ruta del directorio
 * @returns {number} - Tamaño en bytes
 */
function getDirectorySize(dirPath) {
  let size = 0;
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        size += getDirectorySize(fullPath);
      } else {
        const stats = fs.statSync(fullPath);
        size += stats.size;
      }
    }
  } catch (error) {
    // Ignoramos errores
  }
  return size;
}

/**
 * Formatea bytes a una representación legible
 * @param {number} bytes - Tamaño en bytes
 * @returns {string} - Tamaño formateado
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// Función principal
function main() {
  // Obtener la ruta del argumento de línea de comandos
  const targetPath = process.argv[2];
  
  if (!targetPath) {
    console.error('Error: Debes proporcionar una ruta de carpeta.');
    console.log('Uso: node index.js <ruta-de-carpeta>');
    console.log('Ejemplo: node index.js C:\\Users\\Usuario\\Proyectos');
    process.exit(1);
  }
  
  // Verificar que la ruta existe
  if (!fs.existsSync(targetPath)) {
    console.error(`Error: La ruta "${targetPath}" no existe.`);
    process.exit(1);
  }
  
  // Verificar que es un directorio
  const stats = fs.statSync(targetPath);
  if (!stats.isDirectory()) {
    console.error(`Error: "${targetPath}" no es un directorio.`);
    process.exit(1);
  }
  
  console.log(`\nBuscando carpetas node_modules en: ${targetPath}\n`);
  console.log('Esto puede tardar unos momentos...\n');
  
  // Buscar todas las carpetas node_modules
  const nodeModulesPaths = findNodeModules(targetPath);
  
  if (nodeModulesPaths.length === 0) {
    console.log('No se encontraron carpetas node_modules.');
    process.exit(0);
  }
  
  console.log(`Se encontraron ${nodeModulesPaths.length} carpeta(s) node_modules:\n`);
  
  // Mostrar las rutas encontradas y calcular el tamaño total
  let totalSize = 0;
  nodeModulesPaths.forEach((nodePath, index) => {
    const size = getDirectorySize(nodePath);
    totalSize += size;
    console.log(`${index + 1}. ${nodePath} (${formatBytes(size)})`);
  });
  
  console.log(`\nTamaño total: ${formatBytes(totalSize)}\n`);
  
  // Confirmar antes de eliminar
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  rl.question('¿Deseas eliminar estas carpetas? (s/n): ', (answer) => {
    if (answer.toLowerCase() === 's' || answer.toLowerCase() === 'si' || answer.toLowerCase() === 'y' || answer.toLowerCase() === 'yes') {
      console.log('\nEliminando carpetas...\n');
      
      let deleted = 0;
      let failed = 0;
      
      nodeModulesPaths.forEach((nodePath, index) => {
        process.stdout.write(`[${index + 1}/${nodeModulesPaths.length}] Eliminando: ${nodePath}... `);
        if (deleteDirectory(nodePath)) {
          console.log('✓ Eliminada');
          deleted++;
        } else {
          console.log('✗ Error');
          failed++;
        }
      });
      
      console.log(`\n${deleted} carpeta(s) eliminada(s) correctamente.`);
      if (failed > 0) {
        console.log(`${failed} carpeta(s) no se pudieron eliminar.`);
      }
      console.log(`Espacio liberado: ${formatBytes(totalSize)}\n`);
    } else {
      console.log('\nOperación cancelada.\n');
    }
    
    rl.close();
  });
}

// Ejecutar la aplicación
main();

