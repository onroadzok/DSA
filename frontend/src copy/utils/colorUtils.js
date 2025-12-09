/**
 * Convierte un color HEX/RGB a su nombre más cercano en inglés
 * @param {string} hexColor - Color en formato HEX (ej: "#ff0000")
 * @returns {string} - Nombre del color en inglés
 */
export const getColorName = (hexColor) => {
  // Convertir hex a RGB
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);

  // Definir colores base con sus nombres
  const colors = [
    { name: 'black', rgb: [0, 0, 0] },
    { name: 'white', rgb: [255, 255, 255] },
    { name: 'red', rgb: [255, 0, 0] },
    { name: 'green', rgb: [0, 128, 0] },
    { name: 'blue', rgb: [0, 0, 255] },
    { name: 'yellow', rgb: [255, 255, 0] },
    { name: 'cyan', rgb: [0, 255, 255] },
    { name: 'magenta', rgb: [255, 0, 255] },
    { name: 'orange', rgb: [255, 165, 0] },
    { name: 'purple', rgb: [128, 0, 128] },
    { name: 'pink', rgb: [255, 192, 203] },
    { name: 'brown', rgb: [165, 42, 42] },
    { name: 'gray', rgb: [128, 128, 128] },
    { name: 'silver', rgb: [192, 192, 192] },
    { name: 'gold', rgb: [255, 215, 0] },
    { name: 'navy', rgb: [0, 0, 128] },
    { name: 'teal', rgb: [0, 128, 128] },
    { name: 'lime', rgb: [0, 255, 0] },
    { name: 'maroon', rgb: [128, 0, 0] },
    { name: 'olive', rgb: [128, 128, 0] },
    { name: 'beige', rgb: [245, 245, 220] },
    { name: 'lavender', rgb: [230, 230, 250] },
    { name: 'coral', rgb: [255, 127, 80] },
    { name: 'salmon', rgb: [250, 128, 114] },
    { name: 'khaki', rgb: [240, 230, 140] },
    { name: 'violet', rgb: [238, 130, 238] },
    { name: 'indigo', rgb: [75, 0, 130] },
    { name: 'turquoise', rgb: [64, 224, 208] },
    { name: 'crimson', rgb: [220, 20, 60] },
    { name: 'tan', rgb: [210, 180, 140] },
  ];

  // Calcular la distancia euclidiana entre el color dado y cada color base
  let minDistance = Infinity;
  let closestColor = 'unknown';

  colors.forEach((color) => {
    const distance = Math.sqrt(
      Math.pow(r - color.rgb[0], 2) +
      Math.pow(g - color.rgb[1], 2) +
      Math.pow(b - color.rgb[2], 2)
    );

    if (distance < minDistance) {
      minDistance = distance;
      closestColor = color.name;
    }
  });

  return closestColor;
};
