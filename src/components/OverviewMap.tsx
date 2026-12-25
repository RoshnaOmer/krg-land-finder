"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export interface OverviewMapPoint {
  id: string;
  name: string;
  nearest: string;
  gov: string;
  lat: number;
  lng: number;
  count: number;
  estLabel: string;
}

interface OverviewMapProps {
  points: OverviewMapPoint[];
  focusedId: string | null;
  resetTick: number;
  searchActionLabel: string;
  onSelectSector: (point: OverviewMapPoint) => void;
}

export default function OverviewMap({
  points,
  focusedId,
  resetTick,
  searchActionLabel,
  onSelectSector,
}: OverviewMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Map<string, L.CircleMarker>>(new Map());
  const boundsRef = useRef<Array<[number, number]>>([]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!mapRef.current) {
      const map = L.map(el, {
        center: [36.25, 44.15],
        zoom: 9,
        scrollWheelZoom: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 18,
      }).addTo(map);

      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
    }

    // When container transitions from display:none (mobile tab switch) to visible,
    // invalidate Leaflet's cached 0x0 size and re-fit the bubble bounds.
    let prevW = el.clientWidth;
    let prevH = el.clientHeight;
    let rafId = 0;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const wasHidden = prevW === 0 || prevH === 0;
      const resized = Math.abs(w - prevW) > 10 || Math.abs(h - prevH) > 10;
      prevW = w;
      prevH = h;
      if (w > 0 && h > 0 && (wasHidden || resized)) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          const map = mapRef.current;
          if (!map) return;
          map.invalidateSize(false);
          const b = boundsRef.current;
          if (b.length === 1) {
            map.setView(b[0], 12, { animate: false });
          } else if (b.length > 1) {
            map.fitBounds(b, { padding: [36, 36], maxZoom: 12, animate: false });
          } else {
            map.setView([36.25, 44.15], 9, { animate: false });
          }
        });
      }
    });
    ro.observe(el);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    markersRef.current.clear();

    if (points.length === 0) {
      boundsRef.current = [];
      return;
    }

    const maxCount = Math.max(...points.map((p) => p.count), 1);
    const bounds: Array<[number, number]> = [];

    for (const pt of points) {
      bounds.push([pt.lat, pt.lng]);
      const intensity = pt.count / maxCount;
      const radius = Math.round(9 + Math.sqrt(intensity) * 22);

      // 4-step monochrome intensity ramp with transparency so map labels underneath stay readable
      let fillColor = "#a1a1aa";
      let strokeColor = "#52525b";
      let fillOpacity = 0.28;
      let weight = 1.75;

      if (intensity >= 0.75) {
        fillColor = "#09090b";
        strokeColor = "#09090b";
        fillOpacity = 0.52;
        weight = 2.5;
      } else if (intensity >= 0.45) {
        fillColor = "#27272a";
        strokeColor = "#18181b";
        fillOpacity = 0.44;
        weight = 2.2;
      } else if (intensity >= 0.2) {
        fillColor = "#52525b";
        strokeColor = "#27272a";
        fillOpacity = 0.36;
        weight = 2;
      }

      const marker = L.circleMarker([pt.lat, pt.lng], {
        radius,
        color: strokeColor,
        weight,
        fillColor,
        fillOpacity,
      }).addTo(layer);

      const popupEl = document.createElement("div");
      popupEl.style.fontFamily = "inherit";
      popupEl.style.minWidth = "160px";
      popupEl.innerHTML = `
        <div style="font-weight:700;font-size:14px;color:#18181b;">${pt.name}</div>
        <div style="font-size:12px;color:#52525b;margin:2px 0 4px;">${pt.nearest}</div>
        <div style="font-weight:700;font-size:13px;color:#18181b;margin-bottom:6px;">${pt.estLabel}</div>
      `;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = searchActionLabel;
      btn.style.cssText =
        "border:none;background:#18181b;color:#fff;padding:5px 10px;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;width:100%;";
      btn.addEventListener("click", () => onSelectSector(pt));
      popupEl.appendChild(btn);

      marker.bindPopup(popupEl);
      markersRef.current.set(pt.id, marker);
    }

    boundsRef.current = bounds;
    const el = containerRef.current;
    if (el && el.clientWidth > 0 && el.clientHeight > 0) {
      map.invalidateSize(false);
      if (bounds.length === 1) {
        map.setView(bounds[0], 12, { animate: true });
      } else {
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
      }
    }
  }, [points, resetTick, searchActionLabel, onSelectSector]);

  useEffect(() => {
    if (!mapRef.current) return;
    if (!focusedId) {
      mapRef.current.closePopup();
      return;
    }
    const m = markersRef.current.get(focusedId);
    if (m) {
      const ll = m.getLatLng();
      mapRef.current.setView(ll, Math.max(mapRef.current.getZoom(), 11), {
        animate: true,
      });
      m.openPopup();
    }
  }, [focusedId]);

  return <div ref={containerRef} className="overview-map-canvas" />;
}
