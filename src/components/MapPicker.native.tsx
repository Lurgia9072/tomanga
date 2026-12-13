import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import MapView, { type Region } from 'react-native-maps';
import type { Point } from '../data/places';
import { CenterPin } from './MapPin';

const same = (a?: Point, b?: Point) => !!a && !!b && Math.abs(a.lat - b.lat) < 1e-5 && Math.abs(a.lng - b.lng) < 1e-5;

/**
 * Mapa para marcar la tienda (Google Maps en Android, Apple Maps en iOS).
 * El pin queda fijo al centro; se arrastra el mapa. Cuando `value` cambia desde fuera
 * (GPS o un atajo), el mapa vuela hasta ese punto.
 */
export function MapPicker({ value, onChange, height = 260, hint }: { value: Point; onChange: (p: Point) => void; height?: number; hint?: string }) {
  const map = useRef<MapView>(null);
  const last = useRef<Point>(value);
  useEffect(() => {
    if (same(value, last.current)) return;
    last.current = value;
    map.current?.animateToRegion({ latitude: value.lat, longitude: value.lng, latitudeDelta: 0.006, longitudeDelta: 0.006 }, 500);
  }, [value]);
  const onDone = (r: Region) => {
    const p = { lat: r.latitude, lng: r.longitude };
    if (same(p, last.current)) return;
    last.current = p;
    onChange(p);
  };
  return (
    <View style={{ height, borderRadius: 16, overflow: 'hidden' }}>
      <MapView
        ref={map}
        style={{ flex: 1 }}
        initialRegion={{ latitude: value.lat, longitude: value.lng, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
        onRegionChangeComplete={onDone}
        showsUserLocation
        toolbarEnabled={false}
      />
      <CenterPin hint={hint} />
    </View>
  );
}
