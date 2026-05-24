import type { GeoPoint } from "@/types/employee";

const EARTH_RADIUS_METERS = 6371000;

export function getDistanceInMeters(from: GeoPoint, to: GeoPoint) {
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);

  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(fromLatitude) *
      Math.cos(toLatitude) *
      Math.sin(longitudeDelta / 2) ** 2;

  return (
    2 * EARTH_RADIUS_METERS * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
  );
}

export function validateLocationRadius({
  employeeCoordinates,
  shopCoordinates,
  allowedRadiusMeters,
}: {
  employeeCoordinates: GeoPoint;
  shopCoordinates: GeoPoint;
  allowedRadiusMeters: number;
}) {
  const distanceMeters = getDistanceInMeters(
    employeeCoordinates,
    shopCoordinates,
  );

  return {
    distanceMeters,
    isWithinRadius: distanceMeters <= allowedRadiusMeters,
  };
}

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}
