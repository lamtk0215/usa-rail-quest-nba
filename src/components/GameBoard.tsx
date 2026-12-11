import React, { useState, useMemo } from 'react';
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
  const [selectedMissionIds, setSelectedMissionIds] = useState<string[]>([]);

  const currentPlayer = game.players[game.currentPlayerIndex];
  const canStartAction = game.turnState === 'choosing';
  const isDrawingSecond = game.turnState === 'drawing_second';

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

  const handleSelectRoute = (route: Route) => {
    setSelectedRoute(route);
    const valid = getValidColorsForRoute(currentPlayer, route);
    setChosenPayColor(valid[0]);
  };

  const handleConfirmClaim = () => {
    if (!selectedRoute) return;
    onClaimRoute(selectedRoute.id, chosenPayColor);
    setSelectedRoute(null);
    setChosenPayColor(undefined);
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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-3 sm:px-4 py-2.5">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Current Turn Indicator */}
          <div className="flex items-center gap-2.5">
            <span
              className="w-4 h-4 rounded-full ring-2 ring-white/40 shrink-0"
              style={{ backgroundColor: currentPlayer.colorHex }}
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm sm:text-base">
                  {currentPlayer.name}&apos;s Turn
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium">
                  Turn {game.turnNumber}
                </span>
                {game.finalRoundTurnsLeft !== null && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold animate-pulse">
                    Final Round ({game.finalRoundTurnsLeft} left)
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400">
                {isDrawingSecond
                  ? 'Draw 1 more train card to finish your turn'
                  : 'Draw 2 train cards, claim a route, draw missions, or draw an NBA Event'}
              </div>
            </div>
          </div>

          {/* Player Scoreboard Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-0.5">
            {game.players.map((p, idx) => {
              const isCurrent = idx === game.currentPlayerIndex;
              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border shrink-0 transition ${
                    isCurrent
                      ? 'bg-slate-800 border-amber-400/70 text-white shadow'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: p.colorHex }}
                  />
                  <span className="font-semibold truncate max-w-[72px]">{p.name}</span>
                  <span className="font-bold text-amber-400">{getPlayerLiveScore(p)}</span>
                  <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                    <Train className="w-3 h-3" />
                    {p.trainsRemaining}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Utility Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenHowToPlay}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              title="How to Play"
            >
              <BookOpen className="w-4 h-4" />
            </button>
            <button
              onClick={onFinishEarly}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 cursor-pointer"
              title="End Game & Tally Scores"
            >
              <Flag className="w-4 h-4" />
            </button>
            <button
              onClick={onGoHome}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
              title="Home"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Event / Bonus Toast Banner */}
      {game.lastEventBanner && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-1.5 text-center text-xs sm:text-sm font-semibold text-amber-300">
          🏀 {game.lastEventBanner}
        </div>
      )}

      {/* Main Content Grid */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto p-2.5 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4">
        {/* Map Column */}
        <div className="lg:col-span-8 flex flex-col gap-2.5">
          <div className="h-[250px] sm:h-[420px] lg:h-[510px] w-full">
            <USAMap
              players={game.players}
              currentPlayer={currentPlayer}
              claimedRoutes={game.claimedRoutes}
              canAct={canStartAction}
              selectedRouteId={selectedRoute?.id ?? null}
              highlightedCities={highlightedCities}
              onSelectRoute={handleSelectRoute}
            />
          </div>

          {/* Selected Route Claim Bar */}
          {selectedRoute && (
            <div className="bg-slate-900 border border-amber-500/40 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-white text-sm sm:text-base">
                    {getCityDisplayName(selectedRoute.from)} ↔{' '}
                    {getCityDisplayName(selectedRoute.to)}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-200 font-semibold">
                    Length {selectedRoute.length} ({ROUTE_POINTS_BY_LENGTH[selectedRoute.length]} pts)
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 capitalize">
                    {selectedRoute.color === 'gray' ? 'Any Color' : selectedRoute.color}
                  </span>
                  {(CITY_MAP[selectedRoute.from]?.isNBA ||
                    CITY_MAP[selectedRoute.to]?.isNBA) && (
                    <span className="text-xs px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 font-semibold">
                      🏀 +
                      {(CITY_MAP[selectedRoute.from]?.isNBA ? 1 : 0) +
                        (CITY_MAP[selectedRoute.to]?.isNBA ? 1 : 0)}{' '}
                      NBA Bonus
                    </span>
                  )}
                </div>

                {game.claimedRoutes[selectedRoute.id] ? (
                  <div className="text-xs text-slate-400 mt-1">
                    Already claimed by{' '}
                    <strong className="text-white">
                      {game.players.find((p) => p.id === game.claimedRoutes[selectedRoute.id])
                        ?.name ?? 'Player'}
                    </strong>
                  </div>
                ) : (
                  <div className="text-xs text-slate-400 mt-1">
                    Cost: {getRouteEffectiveCost(selectedRoute, currentPlayer)} cards •{' '}
                    {selectedRoute.length} train pieces
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {selectedRouteClaimable && selectedRouteValidColors.length > 1 && (
                  <div className="flex items-center gap-1">
                    {selectedRouteValidColors.map((col) => (
                      <button
                        key={col}
                        onClick={() => setChosenPayColor(col)}
                        className={`px-2 py-1 rounded text-xs font-bold border cursor-pointer ${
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
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
                  >
                    Claim Route
                  </button>
                ) : (
                  !game.claimedRoutes[selectedRoute.id] && (
                    <span className="text-xs text-rose-400 font-medium">
                      {!canStartAction
                        ? 'Finish drawing cards first'
                        : currentPlayer.trainsRemaining < selectedRoute.length
                        ? 'Not enough trains'
                        : 'Need matching train cards'}
                    </span>
                  )
                )}

                <button
                  onClick={() => setSelectedRoute(null)}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right / Bottom Control Panel */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl flex flex-col overflow-hidden">
          {/* Tabs */}
          <div className="grid grid-cols-3 border-b border-slate-800 bg-slate-950/60">
            <button
              onClick={() => setActiveTab('cards')}
              className={`py-2.5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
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
              className={`py-2.5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
                activeTab === 'missions'
                  ? 'border-amber-400 text-amber-400 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Ticket className="w-3.5 h-3.5 shrink-0" />
              Missions
            </button>
            <button
              onClick={() => setActiveTab('routes')}
              className={`py-2.5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer ${
                activeTab === 'routes'
                  ? 'border-amber-400 text-amber-400 bg-slate-900'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <RouteIcon className="w-3.5 h-3.5 shrink-0" />
              Routes ({claimableRoutes.length})
            </button>
          </div>

          <div className="p-3.5 sm:p-4 overflow-y-auto flex-1 space-y-4">
            {activeTab === 'cards' && (
              <>
                {/* Active Event Card if any */}
                {currentPlayer.activeEvent && (
                  <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-400/40 text-xs">
                    <div className="font-bold text-sky-300 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Active Event: {currentPlayer.activeEvent.name}
                    </div>
                    <div className="text-slate-300 mt-0.5">
                      {currentPlayer.activeEvent.description}
                    </div>
                  </div>
                )}

                {/* Train Card Market */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Train Card Market ({game.trainDeck.length} in deck)
                    </h3>
                    {isDrawingSecond && (
                      <span className="text-[11px] font-bold text-amber-400">
                        Pick 1 more card
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {game.faceUpCards.map((card, idx) => {
                      const style = TRAIN_CARD_STYLES[card];
                      const disabled = isDrawingSecond && card === 'wild';
                      return (
                        <button
                          key={`${card}-${idx}`}
                          disabled={disabled}
                          onClick={() => onDrawFaceUp(idx)}
                          className={`py-3 px-2 rounded-xl border-2 font-bold text-xs shadow transition flex flex-col items-center justify-center gap-0.5 ${
                            style.bg
                          } ${style.border} ${style.text} ${
                            disabled
                              ? 'opacity-35 cursor-not-allowed'
                              : 'hover:scale-[1.03] cursor-pointer'
                          }`}
                        >
                          <span>{card === 'wild' ? '★ WILD' : style.label}</span>
                          {card === 'wild' && (
                            <span className="text-[9px] opacity-80">Full Turn</span>
                          )}
                        </button>
                      );
                    })}

                    <button
                      onClick={onDrawDeck}
                      disabled={game.trainDeck.length === 0 && game.trainDiscard.length === 0}
                      className="py-3 px-2 rounded-xl border-2 border-dashed border-slate-600 bg-slate-950 hover:border-amber-400 text-slate-200 font-bold text-xs transition flex flex-col items-center justify-center cursor-pointer"
                    >
                      <span>Deck</span>
                      <span className="text-[10px] text-slate-400">Mystery</span>
                    </button>
                  </div>
                </div>

                {/* Special Turn Actions */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    disabled={!canStartAction || game.missionDeck.length === 0}
                    onClick={onStartDrawMissions}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                      canStartAction && game.missionDeck.length > 0
                        ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-white cursor-pointer'
                        : 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    <Ticket className="w-4 h-4 text-emerald-400" />
                    Draw Missions
                  </button>

                  <button
                    disabled={!canStartAction}
                    onClick={onDrawEvent}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition ${
                      canStartAction
                        ? 'bg-indigo-600/20 hover:bg-indigo-600/30 border-indigo-500/40 text-indigo-200 cursor-pointer'
                        : 'bg-slate-950 border-slate-800 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    NBA Event Card
                  </button>
                </div>

                {/* Current Player Hand */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    {currentPlayer.name}&apos;s Hand ({currentPlayer.hand.length} cards)
                  </h3>
                  <div className="grid grid-cols-4 gap-1.5">
                    {HAND_ORDER.map((color) => {
                      const count = handCounts[color];
                      const style = TRAIN_CARD_STYLES[color];
                      return (
                        <div
                          key={color}
                          className={`rounded-lg p-2 border text-center transition ${
                            count > 0
                              ? `${style.bg} ${style.border} ${style.text}`
                              : 'bg-slate-950/60 border-slate-800 text-slate-600'
                          }`}
                        >
                          <div className="text-[10px] font-bold uppercase truncate">
                            {style.label}
                          </div>
                          <div className="text-base font-extrabold leading-tight">
                            {count}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'missions' && (
              <>
                {/* Destination Missions */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Destination Missions
                    </h3>
                    {highlightedCities.length > 0 && (
                      <button
                        onClick={() => setHighlightedCities([])}
                        className="text-[11px] text-amber-400 hover:underline cursor-pointer"
                      >
                        Clear Highlight
                      </button>
                    )}
                  </div>
                  <div className="space-y-2">
                    {currentPlayer.missions.map((m) => {
                      const done = currentPlayer.completedMissionIds.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          onClick={() => setHighlightedCities([m.from, m.to])}
                          className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between transition cursor-pointer ${
                            done
                              ? 'bg-emerald-500/10 border-emerald-500/40'
                              : 'bg-slate-950/80 border-slate-800 hover:border-amber-400/50'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-semibold text-white">
                            {done ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                            )}
                            <span>
                              {getCityDisplayName(m.from)} → {getCityDisplayName(m.to)}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-amber-400">
                            +{m.points}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* NBA Road Trips */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-orange-400 mb-2">
                    🏀 NBA Road Trip Challenges
                  </h3>
                  <div className="space-y-2">
                    {NBA_ROAD_TRIPS.map((rt) => {
                      const done = currentPlayer.completedRoadTripIds.includes(rt.id);
                      return (
                        <button
                          key={rt.id}
                          onClick={() => setHighlightedCities(rt.cities)}
                          className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                            done
                              ? 'bg-amber-500/15 border-amber-400/50'
                              : 'bg-slate-950/80 border-slate-800 hover:border-orange-400/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white flex items-center gap-1.5">
                              {done && <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />}
                              {rt.name}
                            </span>
                            <span className="text-xs font-bold text-orange-400">
                              +{rt.bonusPoints} pts
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-400 mt-1">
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
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Claimable Routes Right Now
                  </h3>
                  {claimableRoutes.length === 0 ? (
                    <div className="text-xs text-slate-500 bg-slate-950/60 border border-slate-800 rounded-xl p-3">
                      No claimable routes yet. Draw more train cards!
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                      {claimableRoutes.map((r) => (
                        <button
                          key={r.id}
                          onClick={() => handleSelectRoute(r)}
                          className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between text-xs transition cursor-pointer ${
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
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Match Log
                  </h3>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {game.logs.map((entry) => (
                      <div
                        key={entry.id}
                        className="text-[11px] text-slate-300 bg-slate-950/60 rounded-lg px-2.5 py-1.5 border border-slate-800/70"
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
