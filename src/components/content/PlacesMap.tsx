"use client";
import { useEffect, useRef, useState } from "react";
import type { Map as MlMap, Marker } from "maplibre-gl";

export type MapPlace = { slug: string; title: string; lat: number; lng: number };

// OpenFreeMap (free, OSM data, attribution shown by MapLibre). Brighter style for XP, quieter for macOS.
const STYLE = { xp: "https://tiles.openfreemap.org/styles/bright", mac: "https://tiles.openfreemap.org/styles/positron" };
const env = () => (document.documentElement.dataset.env === "mac" ? "mac" : "xp");

/**
 * MapLibre is imported dynamically inside the effect, so it never ships in the page bundle
 * and never runs on the server. Markers are links (keyboard reachable). If WebGL or the
 * tiles fail, a message points to the list, which always has every place.
 */
export function PlacesMap({ places }: { places: MapPlace[] }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const markers = useRef<Marker[]>([]);
  const lib = useRef<typeof import("maplibre-gl") | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let observer: MutationObserver | undefined;
    (async () => {
      try {
        const [ml] = await Promise.all([import("maplibre-gl"), import("maplibre-gl/dist/maplibre-gl.css")]);
        if (cancelled || !el.current) return;
        lib.current = ml;
        // Turbopack rewrites import.meta.url, so MapLibre's default worker URL resolves to "" ("Worker failed to load").
        // Emit the worker as a same-origin asset instead (allowed by CSP worker-src 'self').
        ml.setWorkerUrl(new URL(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url), location.href).href);
        const m = new ml.Map({
          container: el.current,
          style: STYLE[env()],
          center: [20, 30],
          zoom: 1.3,
          attributionControl: { compact: true },
          cooperativeGestures: true,
        });
        m.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
        m.on("error", (e) => console.warn("[places map]", e.error?.message));
        map.current = m;
        observer = new MutationObserver(() => m.setStyle(STYLE[env()]));
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-env"] });
        setReady(true);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      observer?.disconnect();
      map.current?.remove();
      map.current = null;
    };
  }, []);

  // Sync markers with the filtered places.
  useEffect(() => {
    const ml = lib.current;
    const m = map.current;
    if (!ready || !ml || !m) return;
    markers.current.forEach((mk) => mk.remove());
    markers.current = places.map((p) => {
      const a = document.createElement("a");
      a.href = `/places/${p.slug}`;
      a.className = "map-pin";
      a.setAttribute("aria-label", p.title);
      a.title = p.title;
      return new ml.Marker({ element: a, anchor: "bottom" }).setLngLat([p.lng, p.lat]).addTo(m);
    });
    if (places.length) {
      const b = new ml.LngLatBounds();
      places.forEach((p) => b.extend([p.lng, p.lat]));
      m.fitBounds(b, { padding: 60, maxZoom: 9, duration: 0 });
    }
  }, [places, ready]);

  if (failed) return <p className="empty-state">The map could not be loaded in this browser. Every place is listed below.</p>;
  return <div ref={el} className="places__map" role="region" aria-label="Map of visited places. The same places are listed below." />;
}
