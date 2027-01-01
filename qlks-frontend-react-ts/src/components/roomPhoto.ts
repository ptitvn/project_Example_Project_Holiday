const images = ["1611892440504-42a792e24d32", "1618773928121-c32242e63f39", "1566665797739-1674de7a421a"];

export function roomImage(id: number) {
  return `/hotel/${images[Math.abs(id - 1) % images.length]}.jpg`;
}
