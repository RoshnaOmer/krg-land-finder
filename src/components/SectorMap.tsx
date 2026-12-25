"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface SectorMapProps {
  lat: number;
  lng: number;
  label: string;
  nearest: string;
}

export default function SectorMap({ lat, lng, label, nearest }: SectorMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 13,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    // Soft circle to emphasize approximate sector zone rather than exact parcel pin
    L.circle([lat, lng], {
      color: "#27272a",
      fillColor: "#27272a",
      fillOpacity: 0.14,
      weight: 2,
      radius: 1200,
    }).addTo(map);

    const marker = L.circleMarker([lat, lng], {
      radius: 8,
      color: "#ffffff",
      weight: 2.5,
      fillColor: "#18181b",
      fillOpacity: 1,
    }).addTo(map);

    marker
      .bindPopup(
        `<div style="font-family: inherit; text-align: start;">
          <strong>${label}</strong><br/>
          <span style="font-size: 12px; color: #4a5a54;">${nearest}</span>
        </div>`
      )
      .openPopup();

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng, label, nearest]);

  return <div ref={containerRef} className="map-container" />;
}
