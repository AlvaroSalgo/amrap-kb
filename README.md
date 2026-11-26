# AMRAP KB

PWA personal para guardar y consultar entrenamientos **AMRAP** y de **rondas fijas** con pesa rusa. Funciona sin conexión y guarda todos los datos en el propio dispositivo.

**App:** https://alvarosalgo.github.io/amrap-kb/

## Uso

1. Abre la URL en Chrome (Android).
2. Menú ⋮ → **Instalar aplicación** o **Añadir a pantalla de inicio**.
3. Crea una rutina con el botón **+**:
   - **AMRAP:** tantas rondas como puedas dentro de un tiempo.
   - **Rondas:** un número cerrado de rondas, sin reloj.
4. Añade los movimientos de pesa rusa y sus repeticiones. El nombre se genera solo, pero puedes cambiarlo.
5. Entrena desde la ficha de la rutina. El modo AMRAP incluye cronómetro, cuenta de rondas y pantalla siempre encendida; el modo Rondas solo cuenta rondas.
6. Al terminar, guarda el resultado para verlo en el historial.

## Copias de seguridad

Los datos viven en IndexedDB dentro del navegador. **No hay servidor ni sincronización.** Si borras los datos de Chrome o cambias de móvil, se pierden.

- **Ajustes → Exportar JSON** descarga una copia completa.
- **Ajustes → Importar JSON** sustituye los datos actuales por los de la copia.
- La app avisa cuando llevas 14 días sin exportar.

## Desarrollo local

No hay build ni dependencias. Con Python:

```bash
python -m http.server 8765
```

Abre `http://localhost:8765/`. El service worker necesita un contexto seguro: `localhost` funciona.

## Estructura

```
index.html          Estructura y arranque
styles.css          Tema oscuro, acento naranja
app.js              Datos (IndexedDB), vistas, entreno y backup
manifest.json       Metadatos de la PWA
sw.js               Caché offline
icons/              Iconos 192 y 512
```

## Privacidad

El repositorio es público, pero tus rutinas y resultados **no** se suben a ningún sitio: se quedan en el almacenamiento del navegador del móvil. El código no contiene datos personales.
