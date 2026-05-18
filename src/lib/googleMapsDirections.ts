import type { Coordinates } from './serviceSearch';

interface GoogleMapsDirectionsOptions {
  destination: Coordinates;
  origin?: Coordinates | null;
}

function formatCoordinates([lat, lng]: Coordinates): string {
  return `${lat},${lng}`;
}

export function buildGoogleMapsDirectionsUrl({
  destination,
  origin = null,
}: GoogleMapsDirectionsOptions): string {
  const url = new URL('https://www.google.com/maps/dir/');

  url.searchParams.set('api', '1');
  url.searchParams.set('destination', formatCoordinates(destination));

  if (origin) {
    url.searchParams.set('origin', formatCoordinates(origin));
  }

  return url.toString();
}
