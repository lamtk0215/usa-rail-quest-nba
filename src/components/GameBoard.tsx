import React, { useState, useMemo, useEffect } from 'react';
import {
  Train,
  Sparkles,
  Ticket,
  BookOpen,
  Home,
  Flag,
  Layers,
  CheckCircle2,
  MapPin,
  Route as RouteIcon,
  X,
} from 'lucide-react';
import { GameState, Route, TrainColor } from '../types/game';
import {
  CITY_MAP,
  ROUTES,
  TRAIN_CARD_STYLES,
  ROUTE_POINTS_BY_LENGTH,
} from '../data/usaMap';
import { NBA_ROAD_TRIPS } from '../data/missionsAndEvents';
import {
  canClaimRoute,
  getValidColorsForRoute,
  getRouteEffectiveCost,
  getPlayerLiveScore,
  getCityDisplayName,
} from '../engine/gameLogic';
import { USAMap } from './USAMap';

interface GameBoardProps {
  game: GameState;
  onDrawFaceUp: (index: number) => void;
  onDrawDeck: () => void;
  onClaimRoute: (routeId: string, chosenColor?: TrainColor) => void;
  onStartDrawMissions: () => void;
  onConfirmMissions: (keptIds: string[]) => void;
  onDrawEvent: () => void;
  onFinishEarly: () => void;
  onOpenHowToPlay: () => void;
  onGoHome: () => void;
}

type SideTab = 'cards' | 'missions' | 'routes';

const HAND_ORDER: TrainColor[] = [
  'red',
  'blue',
  'green',
  'yellow',
  'orange',
  'purple',
  'white',
  'wild',
];

export const GameBoard: React.FC<GameBoardProps> = ({
  game,
  onDrawFaceUp,
  onDrawDeck,
  onClaimRoute,
  onStartDrawMissions,
  onConfirmMissions,
  onDrawEvent,
  onFinishEarly,
  onOpenHowToPlay,
  onGoHome,
}) => {
  const [activeTab, setActiveTab] = useState<SideTab>('cards');
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [chosenPayColor, setChosenPayColor] = useState<TrainColor | undefined>(undefined);
  const [highlightedCities, setHighlightedCities] = useState<string[]>([]);
  const [selectedHandColor, setSelectedHandColor] = useState<TrainColor | null>(null);
  const [selectedMissionIds, setSelectedMissionIds] = useState<string[]>([]);

  const currentPlayer = game.players[game.currentPlayerIndex];
  const canStartAction = game.turnState === 'choosing';
  const isDrawingSecond = game.turnState === 'drawing_second';

  // Reset per-player UI selections when turn changes
  useEffect(() => {
    setSelectedHandColor(null);
    setSelectedRoute(null);
    setChosenPayColor(undefined);
    setHighlightedCities([]);
  }, [game.currentPlayerIndex, game.turnNumber]);

  const handCounts = useMemo(() => {
    const counts: Record<TrainColor, number> = {
      red: 0,
      blue: 0,
      green: 0,
      yellow: 0,
      orange: 0,
      purple: 0,
      white: 0,
      wild: 0,
    };
    for (const c of currentPlayer.hand) counts[c] += 1;
    return counts;
  }, [currentPlayer.hand]);

  const claimableRoutes = useMemo(() => {
    return ROUTES.filter((r) =>
      canClaimRoute(currentPlayer, r, game.claimedRoutes)
    );
  }, [currentPlayer, game.claimedRoutes]);

  // Map each hand card color to the routes playable with that color right now
  const playableRoutesByColor = useMemo(() => {
    const map: Record<TrainColor, Route[]> = {
      red: [],
      blue: [],
      green: [],
      yellow: [],
      orange: [],
      purple: [],
      white: [],
      wild: [],
    };
    for (const r of claimableRoutes) {
      const validColors = getValidColorsForRoute(currentPlayer, r);
      for (const c of validColors) {
        if (!map[c].some((x) => x.id === r.id)) {
          map[c].push(r);
        }
      }
      if (handCounts.wild > 0) {
        map.wild.push(r);
      }
    }
    return map;
  }, [claimableRoutes, currentPlayer, handCounts.wild]);

  const suggestedRoutesForSelectedColor = useMemo(() => {
    if (!selectedHandColor) return [];
    return playableRoutesByColor[selectedHandColor] ?? [];
  }, [selectedHandColor, playableRoutesByColor]);

  const highlightedRouteIds = useMemo(
    () => suggestedRoutesForSelectedColor.map((r) => r.id),
    [suggestedRoutesForSelectedColor]
  );

  const handleSelectRoute = (route: Route) => {
    setSelectedRoute(route);
    const valid = getValidColorsForRoute(currentPlayer, route);
    if (selectedHandColor && valid.includes(selectedHandColor)) {
      setChosenPayColor(selectedHandColor);
    } else {
      setChosenPayColor(valid[0]);
    }
  };

  const handleToggleHandColor = (color: TrainColor) => {
    if (handCounts[color] === 0) return;
    setSelectedHandColor((prev) => (prev === color ? null : color));
  };

  const handleConfirmClaim = () => {
    if (!selectedRoute) return;
    onClaimRoute(selectedRoute.id, chosenPayColor);
    setSelectedRoute(null);
    setChosenPayColor(undefined);
    setSelectedHandColor(null);
  };

  const toggleMissionPick = (id: string) => {
    setSelectedMissionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirmMissionModal = () => {
    if (selectedMissionIds.length === 0) return;
    onConfirmMissions(selectedMissionIds);
    setSelectedMissionIds([]);
  };

  const selectedRouteValidColors = selectedRoute
    ? getValidColorsForRoute(currentPlayer, selectedRoute)
    : [];
  const selectedRouteClaimable =
    selectedRoute &&
    canStartAction &&
    canClaimRoute(currentPlayer, selectedRoute, game.claimedRoutes);

  return (
    <div className="min-h-dvh landscape:h-dvh lg:h-dvh bg-slate-950 text-slate-100 flex flex-col landscape:overflow-hidden lg:overflow-hidden">
      {/* Compact Top Header Bar */}
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-2.5 sm:px-4 py-1.5 sm:py-2 shrink-0">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          {/* Current Turn Indicator */}
          <div className="flex items-center gap-2">
            <span
              className="w-3.5 h-3.5 rounded-full ring-2 ring-white/40 shrink-0"
              style={{ backgroundColor: currentPlayer.colorHex }}
            />
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-white text-xs sm:text-sm">
                {currentPlayer.name}
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium">
                T{game.turnNumber}
              </span>
              {isDrawingSecond && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                  Draw 1 more
                </span>
              )}
              {game.finalRoundTurnsLeft !== null && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold animate-pulse">
                  Final ({game.finalRoundTurnsLeft})
                </span>
              )}
            </div>
          </div>

          {/* Player Scoreboard Strip */}
          <div className="flex items-center gap-1 overflow-x-auto max-w-full">
            {game.players.map((p, idx) => {
              const isCurrent = idx === game.currentPlayerIndex;
              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] border shrink-0 transition ${
                    isCurrent
                      ? 'bg-slate-800 border-amber-400/70 text-white shadow'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: p.colorHex }}
                  />
                  <span className="font-semibold truncate max-w-[56px] sm:max-w-[72px]">
                    {p.name}
                  </span>
                  <span className="font-bold text-amber-400">{getPlayerLiveScore(p)}</span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                    <Train className="w-2.5 h-2.5" />
                    {p.trainsRemaining}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Utility Buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={onOpenHowToPlay}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              title="How to Play"
            >
              <BookOpen className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onFinishEarly}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 cursor-pointer"
              title="End Game & Tally Scores"
            >
              <Flag className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onGoHome}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              title="Home"
            >
              <Home className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Event / Bonus Toast Banner */}
      {game.lastEventBanner && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-3 py-1 text-center text-xs font-semibold text-amber-300 shrink-0">
          🏀 {game.lastEventBanner}
        </div>
      )}

      {/* Main Content Grid — Landscape phone & desktop use side-by-side split */}
      <main className="flex-1 min-h-0 max-w-[1600px] w-full mx-auto p-2 sm:p-3 grid grid-cols-1 landscape:grid-cols-12 lg:grid-cols-12 gap-2 sm:gap-3">
        {/* Map + Always-Visible Mission HUD Column */}
        <div className="landscape:col-span-7 lg:col-span-8 flex flex-col gap-1.5 min-h-0">
          {/* Interactive USA Map (large on portrait, full flex-1 height on landscape/desktop) */}
          <div className="h-[44vh] min-h-[290px] landscape:h-auto landscape:min-h-0 landscape:flex-1 lg:h-auto lg:min-h-0 lg:flex-1 w-full">
            <USAMap
              players={game.players}
              currentPlayer={currentPlayer}
              claimedRoutes={game.claimedRoutes}
              canAct={canStartAction}
              selectedRouteId={selectedRoute?.id ?? null}
              highlightedCities={highlightedCities}
              highlightedRouteIds={highlightedRouteIds}
              onSelectRoute={handleSelectRoute}
            />
          </div>

          {/* Always-Visible Mission Quick-Bar (see missions while viewing the map!) */}
          <div className="bg-slate-900/95 border border-slate-800 rounded-lg px-2 py-1.5 flex items-center gap-1.5 overflow-x-auto shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 shrink-0 flex items-center gap-1 pr-1 border-r border-slate-800">
              <Ticket className="w-3 h-3" />
              Missions
            </span>
            {currentPlayer.missions.map((m) => {
              const done = currentPlayer.completedMissionIds.includes(m.id);
              const isHighlighted =
                highlightedCities.length === 2 &&
                highlightedCities.includes(m.from) &&
                highlightedCities.includes(m.to);
              return (
                <button
                  key={m.id}
                  onClick={() =>
                    setHighlightedCities(isHighlighted ? [] : [m.from, m.to])
                  }
                  className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer ${
                    done
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : isHighlighted
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-amber-400/50'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                  ) : (
                    <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                  )}
                  <span>
                    {getCityDisplayName(m.from)}→{getCityDisplayName(m.to)}
                  </span>
                  <span className="text-amber-400 font-bold">+{m.points}</span>
                </button>
              );
            })}
            {highlightedCities.length > 0 && (
              <button
                onClick={() => setHighlightedCities([])}
                className="shrink-0 ml-auto p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                title="Clear map highlight"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Card-Color Route Hint Strip (when player taps a color in their hand) */}
          {selectedHandColor && !selectedRoute && (
            <div className="bg-amber-500/10 border border-amber-400/40 rounded-lg px-2.5 py-1.5 flex items-center gap-2 overflow-x-auto shrink-0">
              <span className="text-[11px] font-bold text-amber-300 shrink-0">
                {TRAIN_CARD_STYLES[selectedHandColor].label} routes (
                {suggestedRoutesForSelectedColor.length}):
              </span>
              {suggestedRoutesForSelectedColor.length === 0 ? (
                <span className="text-[11px] text-slate-400">
                  No claimable routes with {TRAIN_CARD_STYLES[selectedHandColor].label} yet.
                </span>
              ) : (
                suggestedRoutesForSelectedColor.slice(0, 6).map((r) => (
                  <button
                    key={r.id}
                    onClick={() => handleSelectRoute(r)}
                    className="shrink-0 px-2 py-0.5 rounded bg-slate-900 hover:bg-amber-500 hover:text-slate-950 border border-amber-400/40 text-[11px] font-semibold text-white transition cursor-pointer"
                  >
                    {getCityDisplayName(r.from)}–{getCityDisplayName(r.to)} ({r.length})
                  </button>
                ))
              )}
              <button
                onClick={() => setSelectedHandColor(null)}
                className="shrink-0 ml-auto p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                title="Clear color hint"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Selected Route Claim Bar */}
          {selectedRoute && (
            <div className="bg-slate-900 border border-amber-500/50 rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 shadow-lg shrink-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-white text-xs sm:text-sm">
                  {getCityDisplayName(selectedRoute.from)} ↔{' '}
                  {getCityDisplayName(selectedRoute.to)}
                </span>
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 font-semibold">
                  {getRouteEffectiveCost(selectedRoute, currentPlayer)} cards •{' '}
                  {ROUTE_POINTS_BY_LENGTH[selectedRoute.length]} pts
                </span>
                {(CITY_MAP[selectedRoute.from]?.isNBA ||
                  CITY_MAP[selectedRoute.to]?.isNBA) && (
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 font-semibold">
                    🏀 +
                    {(CITY_MAP[selectedRoute.from]?.isNBA ? 1 : 0) +
                      (CITY_MAP[selectedRoute.to]?.isNBA ? 1 : 0)}{' '}
                    NBA
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {selectedRouteClaimable && selectedRouteValidColors.length > 1 && (
                  <div className="flex items-center gap-1">
                    {selectedRouteValidColors.map((col) => (
                      <button
                        key={col}
                        onClick={() => setChosenPayColor(col)}
                        className={`px-2 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                          TRAIN_CARD_STYLES[col].bg
                        } ${TRAIN_CARD_STYLES[col].text} ${
                          chosenPayColor === col
                            ? 'ring-2 ring-amber-300 border-white'
                            : 'opacity-70 border-transparent'
                        }`}
                      >
                        {TRAIN_CARD_STYLES[col].label}
                      </button>
                    ))}
                  </div>
                )}

                {selectedRouteClaimable ? (
                  <button
                    onClick={handleConfirmClaim}
                    className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    Claim Route
                  </button>
                ) : (
                  !game.claimedRoutes[selectedRoute.id] && (
                    <span className="text-[11px] text-rose-400 font-medium">
                      {!canStartAction
                        ? 'Finish drawing first'
                        : currentPlayer.trainsRemaining < selectedRoute.length
                        ? 'Need more trains'
                        : 'Need matching cards'}
                    </span>
                  )
                )}

                <button
                  onClick={() => setSelectedRoute(null)}
                  className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right / Bottom Control Panel */}
        <div className="landscape:col-span-5 lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl flex flex-col min-h-0 overflow-hidden">
          {/* Tabs */}
          <div className="grid grid-cols-3 border-b border-slate-800 bg-slate-950/60 shrink-0">
            <button
              onClick={() => setActiveTab('cards')}
              className={`py-2 text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 border-b-2 transition cursor-pointer ${
                activeTab === 'cards'
                  ? 'border-amber-400 text-amber-400 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5 shrink-0" />
              Cards
            </button>
            <button
              onClick={() => setActiveTab('missions')}
              className={`py-2 text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 border-b-2 transition cursor-pointer ${
                activeTab === 'missions'
                  ? 'border-amber-400 text-amber-400 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Ticket className="w-3.5 h-3.5 shrink-0" />
              NBA Trips
            </button>
            <button
              onClick={() => setActiveTab('routes')}
              className={`py-2 text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1 border-b-2 transition cursor-pointer ${
                activeTab === 'routes'
                  ? 'border-amber-400 text-amber-400 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <RouteIcon className="w-3.5 h-3.5 shrink-0" />
              Routes ({claimableRoutes.length})
            </button>
          </div>

          <div className="p-2.5 sm:p-3 overflow-y-auto flex-1 space-y-3">
            {activeTab === 'cards' && (
              <>
                {/* Active Event Card if any */}
                {currentPlayer.activeEvent && (
                  <div className="p-2.5 rounded-lg bg-sky-500/15 border border-sky-400/40 text-xs">
                    <div className="font-bold text-sky-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Active Event: {currentPlayer.activeEvent.name}
                    </div>
                    <div className="text-slate-300 mt-0.5 text-[11px]">
                      {currentPlayer.activeEvent.description}
                    </div>
                  </div>
                )}

                {/* Current Player Hand (Tap a color to highlight playable routes on map!) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      Your Hand ({currentPlayer.hand.length})
                    </h3>
                    <span className="text-[10px] text-amber-400">
                      Tap a card to see playable routes
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {HAND_ORDER.map((color) => {
                      const count = handCounts[color];
                      const style = TRAIN_CARD_STYLES[color];
                      const playableCount = playableRoutesByColor[color].length;
                      const isSelected = selectedHandColor === color;

                      return (
                        <button
                          key={color}
                          type="button"
                          disabled={count === 0}
                          onClick={() => handleToggleHandColor(color)}
                          className={`relative rounded-lg p-1.5 border text-center transition ${
                            count > 0
                              ? `${style.bg} ${style.border} ${style.text} cursor-pointer hover:scale-[1.03]`
                              : 'bg-slate-950/60 border-slate-800 text-slate-600 cursor-default'
                          } ${
                            isSelected
                              ? 'ring-2 ring-amber-300 scale-[1.04] shadow-lg'
                              : ''
                          }`}
                        >
                          {count > 0 && playableCount > 0 && (
                            <span
                              title={`${playableCount} route(s) claimable`}
                              className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold flex items-center justify-center shadow"
                            >
                              {playableCount}
                            </span>
                          )}
                          <div className="text-[9px] font-bold uppercase truncate">
                            {style.label}
                          </div>
                          <div className="text-sm font-extrabold leading-tight">
                            {count}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Train Card Market */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Draw Market ({game.trainDeck.length} left)
                    </h3>
                    {isDrawingSecond && (
                      <span className="text-[10px] font-bold text-amber-400">
                        Pick 1 more card
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {game.faceUpCards.map((card, idx) => {
                      const style = TRAIN_CARD_STYLES[card];
                      const disabled = isDrawingSecond && card === 'wild';
                      return (
                        <button
                          key={`${card}-${idx}`}
                          disabled={disabled}
                          onClick={() => onDrawFaceUp(idx)}
                          className={`py-2 px-1.5 rounded-lg border-2 font-bold text-[11px] shadow transition flex flex-col items-center justify-center ${
                            style.bg
                          } ${style.border} ${style.text} ${
                            disabled
                              ? 'opacity-35 cursor-not-allowed'
                              : 'hover:scale-[1.03] cursor-pointer'
                          }`}
                        >
                          <span>{card === 'wild' ? '★ WILD' : style.label}</span>
                        </button>
                      );
                    })}

                    <button
                      onClick={onDrawDeck}
                      disabled={game.trainDeck.length === 0 && game.trainDiscard.length === 0}
                      className="py-2 px-1.5 rounded-lg border-2 border-dashed border-slate-600 bg-slate-950 hover:border-amber-400 text-slate-200 font-bold text-[11px] transition flex flex-col items-center justify-center cursor-pointer"
                    >
                      <span>Deck</span>
                    </button>
                  </div>
                </div>

                {/* Special Turn Actions */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    disabled={!canStartAction || game.missionDeck.length === 0}
                    onClick={onStartDrawMissions}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border text-[11px] font-bold transition ${
                      canStartAction && game.missionDeck.length > 0
                        ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white cursor-pointer'
                        : 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    <Ticket className="w-3.5 h-3.5 text-emerald-400" />
                    Draw Missions
                  </button>

                  <button
                    disabled={!canStartAction}
                    onClick={onDrawEvent}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg border text-[11px] font-bold transition ${
                      canStartAction
                        ? 'bg-indigo-600/20 hover:bg-indigo-600/30 border-indigo-500/40 text-indigo-200 cursor-pointer'
                        : 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    NBA Event
                  </button>
                </div>
              </>
            )}

            {activeTab === 'missions' && (
              <>
                {/* NBA Road Trips */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-orange-400">
                      🏀 NBA Road Trip Challenges
                    </h3>
                    {highlightedCities.length > 0 && (
                      <button
                        onClick={() => setHighlightedCities([])}
                        className="text-[10px] text-amber-400 hover:underline cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    {NBA_ROAD_TRIPS.map((rt) => {
                      const done = currentPlayer.completedRoadTripIds.includes(rt.id);
                      return (
                        <button
                          key={rt.id}
                          onClick={() => setHighlightedCities(rt.cities)}
                          className={`w-full text-left p-2 rounded-lg border transition cursor-pointer ${
                            done
                              ? 'bg-amber-500/15 border-amber-400/50'
                              : 'bg-slate-950/80 border-slate-800 hover:border-orange-400/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white flex items-center gap-1">
                              {done && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                              {rt.name}
                            </span>
                            <span className="text-xs font-bold text-orange-400">
                              +{rt.bonusPoints}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {rt.cities.map(getCityDisplayName).join(' → ')}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'routes' && (
              <>
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Claimable Routes ({claimableRoutes.length})
                  </h3>
                  {claimableRoutes.length === 0 ? (
                    <div className="text-xs text-slate-500 bg-slate-950/60 border border-slate-800 rounded-lg p-2.5">
                      No claimable routes yet. Draw more train cards!
                    </div>
                  ) : (
                    <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
                      {claimableRoutes.map((r) => (
                        <button
                          key={r.id}
                          onClick={() => handleSelectRoute(r)}
                          className={`w-full text-left p-2 rounded-lg border flex items-center justify-between text-xs transition cursor-pointer ${
                            selectedRoute?.id === r.id
                              ? 'bg-amber-500/15 border-amber-400'
                              : 'bg-slate-950/80 border-slate-800 hover:border-sky-400/50'
                          }`}
                        >
                          <span className="font-semibold text-white">
                            {getCityDisplayName(r.from)} – {getCityDisplayName(r.to)}
                          </span>
                          <span className="text-[11px] text-slate-300 capitalize">
                            {r.length}× {r.color}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Log */}
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Match Log
                  </h3>
                  <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                    {game.logs.map((entry) => (
                      <div
                        key={entry.id}
                        className="text-[11px] text-slate-300 bg-slate-950/60 rounded-md px-2 py-1 border border-slate-800/70"
                      >
                        <span
                          className="font-bold mr-1"
                          style={{ color: entry.playerColor }}
                        >
                          {entry.playerName}
                        </span>
                        {entry.message}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Mission Selection Modal */}
      {game.turnState === 'picking_missions' && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-white uppercase">
              Choose Destination Missions
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Select at least 1 mission to keep. Unselected missions return to the deck.
            </p>

            <div className="mt-4 space-y-2.5">
              {game.pendingMissions.map((m) => {
                const picked = selectedMissionIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    onClick={() => toggleMissionPick(m.id)}
                    className={`w-full p-3.5 rounded-xl border-2 flex items-center justify-between transition cursor-pointer ${
                      picked
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <span className="font-semibold text-sm">
                      {getCityDisplayName(m.from)} → {getCityDisplayName(m.to)}
                    </span>
                    <span className="font-bold text-amber-400">+{m.points} pts</span>
                  </button>
                );
              })}
            </div>

            <button
              disabled={selectedMissionIds.length === 0}
              onClick={handleConfirmMissionModal}
              className={`mt-5 w-full py-3 rounded-xl font-bold text-sm transition ${
                selectedMissionIds.length > 0
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              Keep {selectedMissionIds.length} Mission
              {selectedMissionIds.length === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
