import type { GeoPoint } from "@/types/employee";

export type ShopLocationConfig = {
  coordinates: GeoPoint;
  allowedRadiusMeters: number;
};

export function getShopLocationConfig(): ShopLocationConfig {
  return {
    coordinates: {
      latitude: Number(process.env.SHOP_LATITUDE ?? 7.374508),
      longitude: Number(process.env.SHOP_LONGITUDE ?? 80.621087),
    },
    allowedRadiusMeters: Number(process.env.SHOP_ALLOWED_RADIUS_METERS ?? 50),
  };
}
