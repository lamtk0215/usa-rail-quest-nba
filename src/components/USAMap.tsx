import React, { useState, useRef, useMemo } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import {
  MAP_WIDTH,
  MAP_HEIGHT,
  USA_OUTLINE_PATH,
  CITIES,
  CITY_MAP,
  ROUTES,
  ROUTE_COLOR_HEX,
} from '../data/usaMap';
import { City, Route, Player } from '../types/game';
import { canClaimRoute } from '../engine/gameLogic';

interface USAMapProps {
  players: Player[];
  currentPlayer: Player;
  claimedRoutes: Record<string, string>;
  canAct: boolean;
  selectedRouteId: string | null;
  highlightedCities: string[];
  highlightedRouteIds?: string[];
  onSelectRoute: (route: Route) => void;
}

function getRouteCurve(from: City, to: City, curveOffset = 0) {
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = mx + nx * curveOffset;
  const cy = my + ny * curveOffset;

  // Midpoint on quadratic bezier at t=0.5
  const midX = 0.25 * from.x + 0.5 * cx + 0.25 * to.x;
  const midY = 0.25 * from.y + 0.5 * cy + 0.25 * to.y;

  const path =
    curveOffset === 0
      ? `M ${from.x} ${from.y} L ${to.x} ${to.y}`
      : `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`;

  return { path, midX, midY };
}

export const USAMap: React.FC<USAMapProps> = ({
  players,
  currentPlayer,
  claimedRoutes,
  canAct,
  selectedRouteId,
  highlightedCities,
  highlightedRouteIds = [],
  onSelectRoute,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const [hoveredCity, setHoveredCity] = useState<City | null>(null);

  const playerColorById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of players) map[p.id] = p.colorHex;
    return map;
  }, [players]);

  const highlightSet = useMemo(() => new Set(highlightedCities), [highlightedCities]);
  const highlightedRouteSet = useMemo(
    () => new Set(highlightedRouteIds),
    [highlightedRouteIds]
  );
  const hasRouteFilter = highlightedRouteSet.size > 0;

  const handleZoomIn = () => setZoom((z) => Math.min(2.6, +(z + 0.3).toFixed(2)));
  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, +(z - 0.3).toFixed(2));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };
  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-interactive="true"]')) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const maxPanX = (MAP_WIDTH * (zoom - 1)) / 2 + 120;
    const maxPanY = (MAP_HEIGHT * (zoom - 1)) / 2 + 80;
    setPan({
      x: Math.max(-maxPanX, Math.min(maxPanX, dragStartRef.current.panX + dx)),
      y: Math.max(-maxPanY, Math.min(maxPanY, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.15 : -0.15;
      setZoom((z) => {
        const next = Math.max(1, Math.min(2.6, +(z + delta).toFixed(2)));
        if (next === 1) setPan({ x: 0, y: 0 });
        return next;
      });
    }
  };

  return (
    <div className="relative w-full h-full bg-slate-950 rounded-xl border border-slate-800 overflow-hidden select-none">
      {/* Zoom Controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-lg p-1 shadow-lg">
        <button
          onClick={handleZoomIn}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-200 transition"
          title="Zoom In"
          aria-label="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-200 transition"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleReset}
          className="p-1.5 rounded hover:bg-slate-800 text-slate-200 transition"
          title="Reset View"
          aria-label="Reset View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-20 hidden sm:flex items-center gap-3 bg-slate-900/90 backdrop-blur border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-300 shadow-lg">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-3 rounded-full bg-orange-500 border border-amber-200" />
          NBA Market (27)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-slate-400 border border-slate-200" />
          Rail Hub (8)
        </span>
        <span className="text-slate-400">Drag to pan • Tap route to claim</span>
      </div>

      {/* City Tooltip */}
      {hoveredCity && (
        <div className="absolute top-3 left-3 z-20 bg-slate-900/95 backdrop-blur border border-amber-500/40 rounded-lg px-3 py-2 text-xs shadow-xl pointer-events-none max-w-[240px]">
          <div className="font-bold text-white flex items-center gap-1.5">
            {hoveredCity.isNBA && <span className="text-orange-400">🏀</span>}
            {hoveredCity.name}, {hoveredCity.state}
          </div>
          {hoveredCity.isNBA && hoveredCity.teams && (
            <div className="text-amber-300 font-medium mt-0.5">
              NBA: {hoveredCity.teams.join(' & ')}
              {hoveredCity.id === 'new_york' && ' (NY Metro: 2 teams w/ Brooklyn)'}
            </div>
          )}
          {!hoveredCity.isNBA && (
            <div className="text-slate-400 mt-0.5">Connecting Railway Hub</div>
          )}
        </div>
      )}

      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className={`w-full h-full touch-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        <defs>
          <radialGradient id="oceanGrad" cx="50%" cy="50%" r="65%">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
          <linearGradient id="usaLand" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="50%" stopColor="#172033" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background Ocean */}
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#oceanGrad)" />

        <g
          transform={`translate(${MAP_WIDTH / 2 + pan.x}, ${MAP_HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-MAP_WIDTH / 2}, ${-MAP_HEIGHT / 2})`}
        >
          {/* Subtle grid */}
          <g stroke="#1e293b" strokeWidth="0.8" opacity="0.45">
            {[200, 400, 600, 800, 1000].map((x) => (
              <line key={`gx-${x}`} x1={x} y1={20} x2={x} y2={MAP_HEIGHT - 20} />
            ))}
            {[160, 320, 480, 640].map((y) => (
              <line key={`gy-${y}`} x1={20} y1={y} x2={MAP_WIDTH - 20} y2={y} />
            ))}
          </g>

          {/* USA Continent Silhouette */}
          <path
            d={USA_OUTLINE_PATH}
            fill="url(#usaLand)"
            stroke="#334155"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Decorative Watermark */}
          <text
            x="400"
            y="675"
            fill="#334155"
            fontSize="14"
            fontWeight="700"
            letterSpacing="4"
            opacity="0.6"
          >
            USA RAIL QUEST • NBA BASKETBALL EDITION
          </text>

          {/* Railway Routes */}
          {ROUTES.map((route) => {
            const from = CITY_MAP[route.from];
            const to = CITY_MAP[route.to];
            if (!from || !to) return null;

            const { path, midX, midY } = getRouteCurve(from, to, route.curveOffset ?? 0);
            const ownerId = claimedRoutes[route.id];
            const isClaimed = Boolean(ownerId);
            const isSelected = selectedRouteId === route.id;
            const isCardSuggested = !isClaimed && highlightedRouteSet.has(route.id);
            const claimable =
              canAct && !isClaimed && canClaimRoute(currentPlayer, route, claimedRoutes);

            const strokeColor = isClaimed
              ? playerColorById[ownerId] ?? '#f59e0b'
              : ROUTE_COLOR_HEX[route.color];

            const dimUnmatched = hasRouteFilter && !isClaimed && !isCardSuggested && !isSelected;

            return (
              <g
                key={route.id}
                data-interactive="true"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectRoute(route);
                }}
                className="cursor-pointer group"
                opacity={dimUnmatched ? 0.28 : 1}
              >
                {/* Invisible wider hit target for touch */}
                <path d={path} fill="none" stroke="transparent" strokeWidth="20" />

                {/* Selection, card-hint, or claimable outer glow */}
                {(isSelected || isCardSuggested || claimable) && !isClaimed && (
                  <path
                    d={path}
                    fill="none"
                    stroke={
                      isSelected
                        ? '#fbbf24'
                        : isCardSuggested
                        ? '#facc15'
                        : '#38bdf8'
                    }
                    strokeWidth={isSelected ? 11 : isCardSuggested ? 10 : 7}
                    strokeOpacity={isSelected ? 0.65 : isCardSuggested ? 0.55 : 0.25}
                    strokeLinecap="round"
                  />
                )}

                {/* Track bed */}
                <path
                  d={path}
                  fill="none"
                  stroke="#020617"
                  strokeWidth={isClaimed ? 7.5 : isCardSuggested ? 6.5 : 5.5}
                  strokeLinecap="round"
                  opacity={isClaimed ? 0.95 : 0.8}
                />

                {/* Main track line */}
                <path
                  d={path}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isClaimed ? 5 : isCardSuggested ? 4.2 : 3.2}
                  strokeDasharray={isClaimed ? 'none' : '8 5'}
                  strokeLinecap="round"
                  opacity={isClaimed ? 1 : isCardSuggested || claimable ? 1 : 0.65}
                />

                {/* Train sleepers on claimed routes */}
                {isClaimed && (
                  <path
                    d={path}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    strokeDasharray="3 7"
                    opacity="0.7"
                  />
                )}

                {/* Route Length Badge */}
                {!isClaimed && (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <circle
                      r={isSelected || isCardSuggested ? 10.5 : 8.5}
                      fill={isCardSuggested ? '#facc15' : '#0f172a'}
                      stroke={isSelected ? '#fbbf24' : isCardSuggested ? '#0f172a' : strokeColor}
                      strokeWidth={isSelected || isCardSuggested ? 2.2 : 1.5}
                    />
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fill={isCardSuggested ? '#0f172a' : '#f8fafc'}
                      fontSize="9.5"
                      fontWeight="800"
                    >
                      {route.length}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Cities */}
          {CITIES.map((city) => {
            const isHighlighted = highlightSet.has(city.id);
            const label = city.shortName ?? city.name;

            return (
              <g
                key={city.id}
                transform={`translate(${city.x}, ${city.y})`}
                data-interactive="true"
                onMouseEnter={() => setHoveredCity(city)}
                onMouseLeave={() => setHoveredCity(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  setHoveredCity((prev) => (prev?.id === city.id ? null : city));
                }}
                className="cursor-pointer"
              >
                {/* Mission/Road Trip highlight pulse ring */}
                {isHighlighted && (
                  <circle
                    r={city.isNBA ? 16 : 12}
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="2.5"
                    strokeDasharray="4 3"
                    filter="url(#glow)"
                  />
                )}

                {city.isNBA ? (
                  /* Original Basketball Icon for NBA Market */
                  <g>
                    <circle
                      r="9.5"
                      fill="#ea580c"
                      stroke={isHighlighted ? '#fef08a' : '#fed7aa'}
                      strokeWidth="1.8"
                    />
                    {/* Basketball seams */}
                    <path
                      d="M -9.2 0 L 9.2 0 M 0 -9.2 L 0 9.2 M -6.2 -6.8 Q -1.5 0 -6.2 6.8 M 6.2 -6.8 Q 1.5 0 6.2 6.8"
                      fill="none"
                      stroke="#1c1917"
                      strokeWidth="1.15"
                    />
                    {/* 2-team indicator dot for Los Angeles */}
                    {city.teams && city.teams.length > 1 && (
                      <circle
                        cx="7.5"
                        cy="-7.5"
                        r="4"
                        fill="#fbbf24"
                        stroke="#0f172a"
                        strokeWidth="1"
                      />
                    )}
                  </g>
                ) : (
                  /* Standard Railway Hub */
                  <circle
                    r="5.5"
                    fill="#94a3b8"
                    stroke="#0f172a"
                    strokeWidth="2"
                  />
                )}

                {/* City Label with dark halo for readability */}
                <text
                  x={city.labelDx ?? 0}
                  y={city.labelDy ?? -13}
                  textAnchor={city.labelAnchor ?? 'middle'}
                  fontSize={city.isNBA ? '10.5' : '9.2'}
                  fontWeight={city.isNBA ? '700' : '600'}
                  fill={isHighlighted ? '#fde047' : city.isNBA ? '#f8fafc' : '#cbd5e1'}
                  stroke="#020617"
                  strokeWidth="3.2"
                  paintOrder="stroke"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};
