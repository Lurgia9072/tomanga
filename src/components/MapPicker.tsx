import 'leaflet/dist/leaflet.css';
import type { Map as LeafletMap } from 'leaflet';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import type { Point } from '../data/places';
import { CenterPin } from './MapPin';

const same = (a?: Point, b?: Point) => !!a && !!b && Math.abs(a.lat - b.lat) < 1e-5 && Math.abs(a.lng - b.lng) < 1e-5;

/**
 * Versión web del mapa (Leaflet + OpenStreetMap, sin API key).
 * Mismo uso que la versión del celular: pin fijo al centro y se arrastra el mapa.
 */
export function MapPicker({ value, onChange, height = 260, hint }: { value: Point; onChange: (p: Point) => void; height?: number; hint?: string }) {
  const box = useRef<HTMLElement | null>(null);
  const map = useRef<LeafletMap | null>(null);
  const last = useRef<Point>(value);
  const cb = useRef(onChange);
  useEffect(() => { cb.current = onChange; }, [onChange]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const L = (await import('leaflet')).default;
      const el = box.current;
      if (!alive || !el || map.current) return;
      const m = L.map(el, { zoomControl: true, attributionControl: true }).setView([last.current.lat, last.current.lng], 16);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
      m.on('moveend', () => {
        const c = m.getCenter();
        const p = { lat: c.lat, lng: c.lng };
        if (same(p, last.current)) return;
        last.current = p;
        cb.current(p);
      });
      map.current = m;
    })();
    return () => { alive = false; map.current?.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    if (same(value, last.current)) return;
    last.current = value;
    map.current?.setView([value.lat, value.lng], 17);
  }, [value]);

  return (
    <View style={{ height, borderRadius: 16, overflow: 'hidden', backgroundColor: '#E8EEDC' }}>
      <View ref={box as never} style={{ flex: 1 }} />
      <CenterPin hint={hint} />
    </View>
  );
}
