"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type * as LeafletNS from "leaflet";

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  color: string;
  title: string;
  sub?: string;
  href?: string;
  critical?: boolean;
}

interface Props {
  center: { lat: number; lng: number };
  zoom?: number;
  markers?: MapMarker[];
  picked?: { lat: number; lng: number } | null;
  onPick?: (lat: number, lng: number) => void;
  className?: string;
  fit?: boolean;
}

/**
 * Plain Leaflet map (no API key needed, OpenStreetMap tiles).
 * Leaflet touches `window`, so this file is only ever loaded through MapView (ssr: false).
 */
export default function LeafletMap({
  center,
  zoom = 12,
  markers = [],
  picked = null,
  onPick,
  className = "h-80 w-full",
  fit = false,
}: Props) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletNS.Map | null>(null);
  const LRef = useRef<typeof LeafletNS | null>(null);
  const layerRef = useRef<LeafletNS.LayerGroup | null>(null);
  const pickRef = useRef(onPick);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    pickRef.current = onPick;
  }, [onPick]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const mod = await import("leaflet");
      if (cancelled || !el.current || mapRef.current) return;
      const L = mod.default;
      const map = L.map(el.current, {
        center: [center.lat, center.lng],
        zoom,
        scrollWheelZoom: false,
      });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }).addTo(map);
      map.on("click", (e: LeafletNS.LeafletMouseEvent) => pickRef.current?.(e.latlng.lat, e.latlng.lng));
      LRef.current = L;
      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      setReady(true);
      window.setTimeout(() => map.invalidateSize(), 250);
    })();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
      setReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ready) mapRef.current?.setView([center.lat, center.lng], zoom, { animate: true });
  }, [ready, center.lat, center.lng, zoom]);

  useEffect(() => {
    const L = LRef.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!ready || !L || !map || !layer) return;
    layer.clearLayers();

    for (const m of markers) {
      const icon = L.divIcon({
        className: "ss-pin",
        html: `<span class="ss-pin-dot${m.critical ? " critical" : ""}" style="background:${m.color}"></span>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
        popupAnchor: [0, -10],
      });
      const marker = L.marker([m.lat, m.lng], { icon });
      // Build the popup with DOM nodes so user-typed text can never inject HTML.
      const wrap = document.createElement("div");
      wrap.className = "min-w-[170px] max-w-[240px]";
      const title = document.createElement("div");
      title.className = "text-sm leading-snug font-semibold text-[#17233f]";
      title.textContent = m.title;
      wrap.appendChild(title);
      if (m.sub) {
        const sub = document.createElement("div");
        sub.className = "mt-0.5 text-xs text-[#6b7590]";
        sub.textContent = m.sub;
        wrap.appendChild(sub);
      }
      if (m.href) {
        const a = document.createElement("a");
        a.href = m.href;
        a.className = "mt-1.5 inline-block text-xs font-semibold text-[#d9541e]";
        a.textContent = "Open →";
        wrap.appendChild(a);
      }
      marker.bindPopup(wrap);
      marker.addTo(layer);
    }

    if (picked) {
      const icon = L.divIcon({
        className: "ss-pin",
        html: '<span class="ss-pin-pick"></span>',
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });
      L.marker([picked.lat, picked.lng], { icon }).addTo(layer);
    }

    if (fit && markers.length > 1) {
      const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
    }
  }, [ready, markers, picked, fit]);

  return <div ref={el} className={className} />;
}
