export const distance = (a, b) => { const R = 6371000, r = (d) => (d * Math.PI) / 180, dLat = r(b.lat - a.latitude), dLng = r(b.lng - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.latitude)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
