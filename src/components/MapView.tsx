"use client";

import dynamic from "next/dynamic";

/** Client-only wrapper so Leaflet is never evaluated on the server. */
const MapView = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-80 w-full items-center justify-center rounded-xl border border-line bg-paper-2 text-sm text-ink-3">
      Loading map…
    </div>
  ),
});

export default MapView;
export type { MapMarker } from "./LeafletMap";
