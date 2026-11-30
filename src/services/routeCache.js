import { ROUTES_LIST } from '../data/routes';
import { POINTS_OF_INTEREST, MAPBOX_TOKEN } from '../config/constants';

const cache = {};
const pending = {};

export function getCachedRoute(routeId) {
  return cache[routeId] || null;
}

export async function fetchAndCacheRoute(rota) {
  if (!rota || !rota.id || !rota.sequence) return null;
  if (cache[rota.id]) return cache[rota.id];
  if (pending[rota.id]) return pending[rota.id];

  const routePoints = rota.sequence
    .map(id => POINTS_OF_INTEREST.find(p => p.id === id))
    .filter(Boolean);

  if (routePoints.length < 2) return null;

  const coords = routePoints.map(p => `${p.longitude},${p.latitude}`).join(';');
  const url = `https://api.mapbox.com/directions/v5/mapbox/walking/${coords}?geometries=geojson&overview=full&access_token=${MAPBOX_TOKEN}`;

  pending[rota.id] = fetch(url)
    .then(response => (response.ok ? response.json() : null))
    .then(data => {
      if (data?.routes?.length > 0) {
        const route = data.routes[0];
        const metros = route.distance;
        const segundos = route.duration;

        const result = {
          coordinates: route.geometry.coordinates,
          distance: metros > 1000 ? (metros / 1000).toFixed(1) + ' km' : Math.round(metros) + ' m',
          duration: Math.round(segundos / 60) + ' min',
        };

        cache[rota.id] = result;
        return result;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      delete pending[rota.id];
    });

  return pending[rota.id];
}

export function preloadAllRoutes() {
  ROUTES_LIST.forEach(rota => {
    fetchAndCacheRoute(rota);
  });
}