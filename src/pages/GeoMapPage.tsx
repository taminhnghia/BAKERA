import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import { MapPin, Navigation, ShieldCheck, Clock, Search, RefreshCw, AlertTriangle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { VIETNAM_PROVINCES_34 } from '../domain/taxonomy.ts';
import { trackEvent } from '../lib/analytics.ts';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

function hasWebGlSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function isValidVnCoord(lat: number, lng: number): boolean {
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= 8 && lat <= 24 && lng >= 102 && lng <= 110;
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
  verified?: boolean;
  hasPromo?: boolean;
  distanceKm: number | null;
  capabilities: string[];
  isDemoFallback?: boolean;
}

const CONSUMER_LAYERS = [
  { id: 'all', label: 'Tất cả tiệm bánh' },
  { id: 'bakery', label: 'Tiệm bánh thủ công' },
  { id: 'home_baker', label: 'Home Baker' },
  { id: 'franchise', label: 'Chuỗi thương hiệu' },
];

const ECOSYSTEM_LAYERS = [
  { id: 'all', label: 'Tất cả đối tác B2B' },
  { id: 'factory', label: 'Nhà máy OEM' },
  { id: 'supplier', label: 'Nhà cung cấp' },
  { id: 'equipment_vendor', label: 'Thiết bị' },
  { id: 'academy', label: 'Học viện' },
];

export const GeoMapPage: React.FC = () => {
  const { showToast, deliveryCity } = useApp();
  const [mapMode, setMapMode] = useState<'consumer' | 'ecosystem'>('consumer');
  const [layer, setLayer] = useState('all');
  const [city, setCity] = useState<string>(deliveryCity || 'all');
  const [search, setSearch] = useState('');
  const [sameDayOnly, setSameDayOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [promoOnly, setPromoOnly] = useState(false);
  const [orgs, setOrgs] = useState<GeoOrg[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isDemoFallback, setIsDemoFallback] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [mapFailed, setMapFailed] = useState(() => !hasWebGlSupport());

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const fetchOrganizations = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    const params = new URLSearchParams();
    params.set('mode', mapMode);
    params.set('limit', '120');
    if (layer !== 'all') params.set('type', layer);
    if (city !== 'all') params.set('city', city);
    if (search.trim()) params.set('search', search.trim());
    if (sameDayOnly) params.set('sameDay', 'true');
    if (verifiedOnly) params.set('verified', 'true');
    if (promoOnly) params.set('hasPromo', 'true');
    if (userCoords) {
      params.set('lat', String(userCoords.lat));
      params.set('lng', String(userCoords.lng));
    }

    try {
      const res = await fetch(`/api/organizations?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setOrgs([]);
        setApiError(data?.error || 'Không thể tải dữ liệu bản đồ từ máy chủ.');
        trackEvent('map_error', { status: res.status });
        return;
      }
      const valid = ((data.organizations || []) as GeoOrg[]).filter((o) => isValidVnCoord(o.lat, o.lng));
      setOrgs(valid);
      setIsDemoFallback(Boolean(data.isDemoFallback));
    } catch {
      setOrgs([]);
      setApiError('Lỗi kết nối mạng khi tải bản đồ BAKERA.');
      trackEvent('map_error', { status: 0 });
    } finally {
      setLoading(false);
    }
  }, [mapMode, layer, city, search, sameDayOnly, verifiedOnly, promoOnly, userCoords]);

  useEffect(() => {
    fetchOrganizations();
  }, [fetchOrganizations]);

  // MapLibre Initialization + ResizeObserver for responsive stability
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapFailed) return;
    let map: maplibregl.Map | null = null;
    let ro: ResizeObserver | null = null;

    try {
      maplibregl.setWorkerUrl(maplibreWorkerUrl);
      const styleUrl =
        import.meta.env.VITE_MAP_STYLE_URL ||
        'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json';
      map = new maplibregl.Map({
        container,
        style: styleUrl,
        center: [106.7009, 10.7769],
        zoom: 10,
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
        trackEvent('map_error', { reason: 'webgl_or_style' });
        setMapFailed(true);
      });
      mapRef.current = map;

      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => {
          try {
            map?.resize();
          } catch {
            // ignore resize errors on unmount
          }
        });
        ro.observe(container);
      }

      return () => {
        ro?.disconnect();
        markersRef.current.forEach((m) => m.remove());
        markersRef.current = [];
        try {
          map?.remove();
        } catch {
          // ignore teardown errors
        }
        mapRef.current = null;
      };
    } catch {
      setMapFailed(true);
    }
  }, [mapFailed]);

  // Sync Markers & Smart Clustering / fitBounds
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mapFailed) return;
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (orgs.length === 0) return;

    const bounds = new maplibregl.LngLatBounds();
    orgs.slice(0, 80).forEach((o) => {
      if (!isValidVnCoord(o.lat, o.lng)) return;
      bounds.extend([o.lng, o.lat]);

      const el = document.createElement('button');
      el.type = 'button';
      el.title = o.name;
      el.style.width = o.id === selectedId ? '34px' : '26px';
      el.style.height = o.id === selectedId ? '34px' : '26px';
      el.style.borderRadius = '9999px';
      el.style.border = '2px solid #FFFDF8';
      el.style.boxShadow = '0 2px 6px rgba(0,0,0,0.22)';
      el.style.backgroundColor =
        o.id === selectedId ? '#B88635' : o.businessType === 'home_baker' ? '#35483D' : o.businessType === 'supplier' ? '#4A5568' : '#543724';
      el.style.color = '#FFFDF8';
      el.style.fontSize = '11px';
      el.style.fontWeight = '700';
      el.style.cursor = 'pointer';
      el.textContent = o.businessType === 'home_baker' ? 'H' : o.businessType === 'factory' ? 'F' : o.businessType === 'supplier' ? 'S' : 'B';
      el.addEventListener('click', () => {
        setSelectedId(o.id);
        trackEvent('map_interaction', { action: 'marker_click', orgId: o.id });
      });

      markersRef.current.push(new maplibregl.Marker({ element: el }).setLngLat([o.lng, o.lat]).addTo(map));
    });

    if (!bounds.isEmpty() && !selectedId) {
      try {
        map.fitBounds(bounds, { padding: 48, maxZoom: 13, duration: 500 });
      } catch {
        // ignore if map not ready
      }
    }
  }, [orgs, selectedId, mapFailed]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      showToast('Trình duyệt không hỗ trợ định vị. Bạn có thể chọn tỉnh/thành thủ công.', 'info');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserCoords(coords);
        setSelectedId(null);
        mapRef.current?.flyTo({ center: [coords.lng, coords.lat], zoom: 12 });
        trackEvent('map_interaction', { action: 'geolocate_success' });
        showToast('Đã tính khoảng cách từ vị trí hiện tại của bạn.', 'success');
      },
      () => {
        const prov = VIETNAM_PROVINCES_34.find((p) => p.nameVi === city) || VIETNAM_PROVINCES_34.find((p) => p.code === 'VN-HCM')!;
        setUserCoords({ lat: prov.lat, lng: prov.lng });
        showToast(`Chưa được cấp quyền GPS — đang ước tính từ trung tâm ${prov.nameVi}.`, 'info');
      },
    );
  };

  const activeLayers = mapMode === 'consumer' ? CONSUMER_LAYERS : ECOSYSTEM_LAYERS;
  const visibleSummary = useMemo(
    () => `${orgs.length} điểm ${mapMode === 'consumer' ? 'mua bánh' : 'đối tác B2B'}`,
    [orgs.length, mapMode],
  );

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#B88635]">BAKERA GEO ENGINE 2.0 · 34 TỈNH THÀNH</p>
          <h1 className="font-editorial text-3xl font-semibold text-[#543724]">
            {mapMode === 'consumer' ? 'Tìm tiệm bánh & Home Baker gần bạn' : 'Bản đồ hệ sinh thái B2B ngành bánh'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 bg-[#F5EDE1] rounded-lg text-xs font-medium">
            <button
              type="button"
              onClick={() => { setMapMode('consumer'); setLayer('all'); setSelectedId(null); }}
              className={`px-3 py-1.5 rounded-md cursor-pointer ${mapMode === 'consumer' ? 'bg-white text-[#543724] shadow-sm' : 'text-[#543724]/70'}`}
            >
              Khách mua bánh
            </button>
            <button
              type="button"
              onClick={() => { setMapMode('ecosystem'); setLayer('all'); setSelectedId(null); }}
              className={`px-3 py-1.5 rounded-md cursor-pointer ${mapMode === 'ecosystem' ? 'bg-white text-[#543724] shadow-sm' : 'text-[#543724]/70'}`}
            >
              Hệ sinh thái B2B
            </button>
          </div>
          <button
            type="button"
            onClick={handleUseLocation}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#35483D] text-[#FFFDF8] text-xs font-medium cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" /> Gần tôi
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5 bg-[#FFFCF4] border border-[#D4A657]/25 rounded-xl p-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#543724]/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên tiệm, quận/huyện, món bánh..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#543724]/20 bg-white"
          />
        </div>
        <select
          value={city}
          onChange={(e) => { setCity(e.target.value); setSelectedId(null); }}
          className="px-3 py-2 text-xs font-medium rounded-lg border border-[#543724]/20 bg-white"
        >
          <option value="all">Toàn quốc (34 tỉnh/TP)</option>
          {VIETNAM_PROVINCES_34.map((p) => (
            <option key={p.code} value={p.nameVi}>{p.nameVi}</option>
          ))}
        </select>
        <label className="inline-flex items-center gap-1.5 text-xs text-[#543724] cursor-pointer px-2">
          <input type="checkbox" checked={sameDayOnly} onChange={(e) => setSameDayOnly(e.target.checked)} className="accent-[#B88635]" />
          Giao trong ngày
        </label>
        <label className="inline-flex items-center gap-1.5 text-xs text-[#543724] cursor-pointer px-2">
          <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} className="accent-[#B88635]" />
          Đã xác thực
        </label>
        <label className="inline-flex items-center gap-1.5 text-xs text-[#543724] cursor-pointer px-2">
          <input type="checkbox" checked={promoOnly} onChange={(e) => setPromoOnly(e.target.checked)} className="accent-[#B88635]" />
          Có ưu đãi
        </label>
      </div>

      {/* Layer Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {activeLayers.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => { setLayer(l.id); setSelectedId(null); }}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap cursor-pointer ${
              layer === l.id ? 'bg-[#543724] text-[#FFFDF8]' : 'bg-[#F5EDE1] text-[#543724]'
            }`}
          >
            {l.label}
          </button>
        ))}
        <span className="ml-auto text-xs text-[#543724]/65 whitespace-nowrap hidden sm:inline">{visibleSummary}</span>
      </div>

      {isDemoFallback && !apiError && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-[#FFF6E5] border border-[#D4A657]/45 text-xs text-[#543724]">
          <Info className="w-4 h-4 text-[#B88635] shrink-0" />
          <span>Đang hiển thị dữ liệu bản đồ <strong>Beta Demo</strong> (500 đối tác trên 34 tỉnh thành — chưa kết nối DB sản xuất). Địa chỉ Home Baker luôn được che giấu bảo vệ riêng tư.</span>
        </div>
      )}

      {apiError && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#8B261D]/10 border border-[#8B261D]/30 text-xs text-[#8B261D]">
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" /> {apiError}
          </span>
          <button
            type="button"
            onClick={fetchOrganizations}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#8B261D] text-white font-medium cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Thử lại
          </button>
        </div>
      )}

      {/* Map + List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 relative min-h-[480px] rounded-2xl overflow-hidden border border-[#543724]/15 bg-[#F5EDE1]">
          {!mapFailed ? (
            <div ref={mapContainerRef} className="w-full h-[540px]" />
          ) : (
            <div className="w-full h-[540px] p-5 flex flex-col justify-between bg-[#F5EDE1]">
              <div className="flex items-center justify-between text-xs text-[#543724]">
                <span className="font-semibold">Bản đồ tọa độ Việt Nam (Chế độ dự phòng ngoại tuyến)</span>
                <span className="font-mono">8°–24°N · 102°–110°E</span>
              </div>
              <svg viewBox="0 0 600 400" className="w-full h-[400px] rounded-xl bg-[#FFFDF8] border border-[#543724]/12">
                {orgs.slice(0, 60).map((o) => {
                  const x = ((o.lng - 102) / 8) * 500 + 50;
                  const y = 365 - ((o.lat - 8) / 16) * 330;
                  const isSel = o.id === selectedId;
                  return (
                    <g key={o.id} onClick={() => setSelectedId(o.id)} className="cursor-pointer">
                      <circle cx={x} cy={y} r={isSel ? 10 : 5.5} fill={isSel ? '#B88635' : o.businessType === 'home_baker' ? '#35483D' : '#543724'} opacity={isSel ? 1 : 0.85} />
                      {isSel && (
                        <text x={x + 12} y={y + 4} fontSize="10" fill="#2A1C12" fontWeight="700">
                          {o.name.slice(0, 26)}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
              <p className="text-[11px] text-[#543724]/65">
                Hiển thị {Math.min(orgs.length, 60)}/{orgs.length} điểm đối tác. Địa chỉ chi tiết của Home Baker được che giấu tự động.
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 space-y-3 max-h-[540px] overflow-y-auto pr-1">
          {loading ? (
            [1, 2, 3, 4].map((n) => <div key={n} className="h-28 rounded-xl bg-[#F5EDE1]/60 animate-pulse" />)
          ) : orgs.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-dashed border-[#543724]/20 space-y-2">
              <p className="text-sm text-[#543724]/75">Không tìm thấy tiệm bánh khớp bộ lọc hiện tại.</p>
              <button
                type="button"
                onClick={() => { setCity('all'); setLayer('all'); setSearch(''); setSameDayOnly(false); setVerifiedOnly(false); setPromoOnly(false); }}
                className="text-xs font-semibold text-[#B88635] underline cursor-pointer"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            orgs.map((o) => {
              const isSelected = o.id === selectedId;
              return (
                <div
                  key={o.id}
                  onClick={() => {
                    setSelectedId(o.id);
                    mapRef.current?.flyTo({ center: [o.lng, o.lat], zoom: 13, duration: 600 });
                  }}
                  className={`p-4 rounded-xl border transition-colors cursor-pointer ${
                    isSelected ? 'border-[#B88635] bg-[#FFF6E5]' : 'border-[#543724]/12 bg-white hover:border-[#543724]/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] text-[#543724]/60">
                        {o.businessType.replace('_', ' ')} · {o.city} · ★ {o.rating.toFixed(1)}
                      </p>
                      <h2 className="text-sm font-semibold text-[#2A1C12] mt-0.5 truncate">{o.name}</h2>
                    </div>
                    {o.distanceKm !== null && (
                      <span className="font-mono text-xs font-semibold text-[#35483D] shrink-0">
                        {o.distanceKm} km
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#543724]/75 mt-1.5 flex items-start gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#B88635] shrink-0 mt-0.5" />
                    <span>{o.address}</span>
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-xs text-[#543724]/70">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {o.openingHours}
                    </span>
                    <Link
                      to={`/bakeries/${o.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="font-semibold text-[#543724] underline hover:text-[#B88635]"
                    >
                      Xem tiệm →
                    </Link>
                  </div>
                  {o.hideExactAddress && (
                    <p className="mt-1.5 text-[11px] text-[#35483D] flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Bảo mật địa chỉ Home Baker
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
