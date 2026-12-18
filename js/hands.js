// Elige el detector de manos: primero el ligero (aguanta mejor el movimiento
// rápido) y, si no cargara, el estándar de respaldo. `kind` dice cuál se usa.
export async function createHandDetector() {
  try {
    const { createLiteDetector } = await import('./hands-lite.js');
    const detect = await createLiteDetector();
    detect.kind = 'ligera';
    return detect;
  } catch (e) {
    console.warn('Detección ligera no disponible, se usa la estándar:', e);
    const { createTasksDetector } = await import('./hands-tasks.js');
    const detect = await createTasksDetector();
    detect.kind = 'estándar';
    return detect;
  }
}
