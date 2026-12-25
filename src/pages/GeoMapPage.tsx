import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { MapPin, Navigation, ShieldCheck, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

function hasWebGlSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

interface GeoOrg {
  id: number;
  slug: string;
  name: string;
  businessType: string;
  city: string;
  district: string;
  address: string;
  hideExactAddress: boolean;
  lat: number;
  lng: number;
  deliveryRadiusKm: number;
  rating: number;
  reviewCount: number;
  openingHours: string;
  sameDayEligible: boolean;
  distanceKm: number | null;
  capabilities: string[];
}

const LAYERS = [
  { id: 'all', label: 'Tất cả lớp' },
  { id: 'bakery', label: 'Tiệm bánh' },
  { id: 'home_baker', label: 'Home Baker' },
  { id: 'factory', label: 'Nhà máy OEM' },
  { id: 'supplier', label: 'Nhà cung cấp' },
  { id: 'academy', label: 'Học viện' },
];

const CITY_CENTERS: Record<string, [number, number]> = {
  'all': [106.7009, 10.7769],
  'TP. Hồ Chí Minh': [106.7009, 10.7769],
  'Hà Nội': [105.8535, 21.0245],
  'Đà Nẵng': [108.1912, 16.0132],
  'Đà Lạt': [108.4383, 11.9416],
};

export const GeoMapPage: React.FC = () => {
  const { showToast } = useApp();
  const [orgs, setOrgs] = useState<GeoOrg[]>([]);
  const [layer, setLayer] = useState('all');
  const [city, setCity] = useState('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [mapFailed, setMapFailed] = useState(() => !hasWebGlSupport());

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (layer !== 'all') params.set('type', layer);
    if (city !== 'all') params.set('city', city);
    if (userCoords) {
      params.set('lat', String(userCoords.lat));
      params.set('lng', String(userCoords.lng));
    }
    fetch(`/api/organizations?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => setOrgs(d.organizations || []))
      .catch(() => setOrgs([]));
  }, [layer, city, userCoords]);

  useEffect(() => {
    if (!mapContainerRef.current || mapFailed) return;
    let map: maplibregl.Map | null = null;
    try {
      maplibregl.setWorkerUrl(maplibreWorkerUrl);
      const styleUrl =
        import.meta.env.VITE_MAP_STYLE_URL ||
        'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json';
      map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: styleUrl,
        center: [106.7009, 10.7769],
        zoom: 11,
        attributionControl: false,
      });
      map.addControl(new maplibregl.NavigationControl(), 'top-right');
      map.addControl(
        new maplibregl.AttributionControl({
          compact: true,
          customAttribution: '© OpenStreetMap · © CARTO · BAKERA GEO',
        }),
      );
      map.on('error', () => {
        setMapFailed(true);
      });
      mapRef.current = map;
      return () => {
        markersRef.current.forEach((m) => m.remove());
        markersRef.current = [];
        try {
          map?.remove();
        } catch {
          // Ignore teardown errors during fast unmount
        }
        mapRef.current = null;
      };
    } catch {
      setMapFailed(true);
    }
  }, [mapFailed]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || mapFailed) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    orgs.forEach((o) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.title = o.name;
      el.style.width = '28px';
      el.style.height = '28px';
      el.style.borderRadius = '9999px';
      el.style.border = '2px solid #FFFDF8';
      el.style.backgroundColor = o.id === selectedId ? '#B98246' : o.businessType === 'supplier' ? '#35483D' : '#543724';
      el.style.color = '#FFFDF8';
      el.style.fontSize = '11px';
      el.style.fontWeight = '700';
      el.style.cursor = 'pointer';
      el.textContent = o.businessType === 'factory' ? 'F' : o.businessType === 'supplier' ? 'S' : 'B';
      el.addEventListener('click', () => setSelectedId(o.id));

      const marker = new maplibregl.Marker({ element: el }).setLngLat([o.lng, o.lat]).addTo(map);
      markersRef.current.push(marker);
    });

    if (city !== 'all' && CITY_CENTERS[city]) {
      map.flyTo({ center: CITY_CENTERS[city], zoom: 12, duration: 700 });
    }
  }, [orgs, selectedId, city, mapFailed]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      showToast('Trình duyệt không hỗ trợ định vị.', 'error');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        mapRef.current?.flyTo({ center: [coords.lng, coords.lat], zoom: 12 });
        showToast('Đã tính khoảng cách từ vị trí hiện tại của bạn.', 'success');
      },
      () => {
        setUserCoords({ lat: 10.7769, lng: 106.7009 });
        showToast('Đang sử dụng tâm điểm Quận 1, TP.HCM để ước tính khoảng cách.', 'info');
      },
    );
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#B98246]">BAKERA GEO ENGINE · MAPLIBRE GL</p>
          <h1 className="font-editorial text-3xl font-semibold text-[#543724]">
            Bản đồ Hệ sinh thái Ngành bánh Việt Nam
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-[#543724]/20 bg-white"
          >
            <option value="all">Toàn quốc</option>
            <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
            <option value="Hà Nội">Hà Nội</option>
            <option value="Đà Nẵng">Đà Nẵng</option>
            <option value="Đà Lạt">Đà Lạt</option>
          </select>
          <button
            type="button"
            onClick={handleUseLocation}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#35483D] text-[#FFFDF8] text-xs font-medium cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            Vị trí của tôi
          </button>
        </div>
      </div>

      {/* Layer Controls */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {LAYERS.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => setLayer(l.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap cursor-pointer ${
              layer === l.id ? 'bg-[#543724] text-[#FFFDF8]' : 'bg-[#F5EDE1] text-[#543724]'
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>

      {/* Synchronized Map + Accessible List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 relative min-h-[480px] rounded-2xl overflow-hidden border border-[#543724]/15 bg-[#F5EDE1]">
          {!mapFailed ? (
            <div ref={mapContainerRef} className="w-full h-[520px]" />
          ) : (
            <div className="w-full h-[520px] p-6 flex flex-col justify-between bg-[#F5EDE1]">
              <div className="flex items-center justify-between text-xs text-[#543724]">
                <span className="font-semibold">Bản đồ tọa độ BAKERA GEO (Chế độ dự phòng ngoại tuyến)</span>
                <span className="font-mono">VN Lat 10.7°–21.1°</span>
              </div>
              <svg viewBox="0 0 600 380" className="w-full h-[380px] rounded-xl bg-[#FFFDF8] border border-[#543724]/12">
                {orgs.map((o) => {
                  const x = ((o.lng - 104.5) / 5.5) * 480 + 60;
                  const y = 340 - ((o.lat - 10.0) / 12.0) * 300;
                  const isSel = o.id === selectedId;
                  return (
                    <g key={o.id} onClick={() => setSelectedId(o.id)} className="cursor-pointer">
                      <circle cx={x} cy={y} r={isSel ? 11 : 7} fill={isSel ? '#B98246' : '#543724'} />
                      <text x={x + 12} y={y + 4} fontSize="10" fill="#2A1C12" fontWeight={isSel ? '700' : '500'}>
                        {o.name.slice(0, 22)}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <p className="text-[11px] text-[#543724]/65">
                Hiển thị {orgs.length} điểm đối tác. Địa chỉ riêng của Home Baker được che giấu tự động để bảo vệ quyền riêng tư.
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-3 max-h-[520px] overflow-y-auto pr-1">
          {orgs.map((o) => {
            const isSelected = o.id === selectedId;
            return (
              <div
                key={o.id}
                onClick={() => {
                  setSelectedId(o.id);
                  mapRef.current?.flyTo({ center: [o.lng, o.lat], zoom: 13.5, duration: 600 });
                }}
                className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#B98246] bg-[#F5EDE1]/75'
                    : 'border-[#543724]/12 bg-white hover:border-[#543724]/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-[#543724]/60">
                      {o.businessType.replace('_', ' ')} · {o.city} · ★ {o.rating.toFixed(1)}
                    </p>
                    <h2 className="text-sm font-semibold text-[#2A1C12] mt-0.5">{o.name}</h2>
                  </div>
                  {o.distanceKm !== null && (
                    <span className="font-mono text-xs font-semibold text-[#35483D] shrink-0">
                      {o.distanceKm} km
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#543724]/75 mt-1.5 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#B98246] shrink-0 mt-0.5" />
                  <span>{o.address}</span>
                </p>
                <div className="mt-2.5 flex items-center justify-between text-xs text-[#543724]/70">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {o.openingHours}
                  </span>
                  <Link
                    to={`/bakeries/${o.slug}`}
                    onClick={(e) => e.stopPropagation()}
                    className="font-semibold text-[#543724] underline hover:text-[#B98246]"
                  >
                    Bakery 360 →
                  </Link>
                </div>
                {o.hideExactAddress && (
                  <p className="mt-1.5 text-[11px] text-[#35483D] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Bảo vệ địa chỉ riêng tư Home Baker
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
