import * as Location from 'expo-location';

/** The student's area, rounded to about 100 metres, so a post shows the area and never an exact spot. */
export async function getApproxLocation(): Promise<{ lat: number; lng: number } | null> {
  try {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) return null;
    const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return {
      lat: Math.round(p.coords.latitude * 1000) / 1000,
      lng: Math.round(p.coords.longitude * 1000) / 1000,
    };
  } catch {
    return null;
  }
}
// END OF FILE