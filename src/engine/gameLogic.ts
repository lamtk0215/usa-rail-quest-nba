import {
  GameState,
  Player,
  Route,
  TrainColor,
  EventCard,
  FinalPlayerScore,
  ActionLogEntry,
} from '../types/game';
import {
  CITIES,
  CITY_MAP,
  ROUTES,
  ROUTE_POINTS_BY_LENGTH,
  PLAYER_COLORS,
} from '../data/usaMap';
import {
  DESTINATION_MISSIONS,
  NBA_ROAD_TRIPS,
  EVENT_CARD_TEMPLATES,
} from '../data/missionsAndEvents';

export const STARTING_TRAINS = 30;
export const STARTING_HAND_SIZE = 4;
export const STARTING_MISSIONS = 3;
export const FACE_UP_COUNT = 5;

const NON_WILD_COLORS: Exclude<TrainColor, 'wild'>[] = [
  'red',
  'blue',
  'green',
  'yellow',
  'orange',
  'purple',
  'white',
];

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function uid(): string {
  return Math.random().toString(36).slice(2, 10);
}

function createTrainDeck(): TrainColor[] {
  const deck: TrainColor[] = [];
  for (const color of NON_WILD_COLORS) {
    for (let i = 0; i < 12; i++) deck.push(color);
  }
  for (let i = 0; i < 12; i++) deck.push('wild');
  return shuffle(deck);
}

function createEventDeck(): EventCard[] {
  const deck: EventCard[] = [];
  for (let copy = 0; copy < 2; copy++) {
    for (const tpl of EVENT_CARD_TEMPLATES) {
      deck.push({ ...tpl, id: `${tpl.type}-${copy}-${uid()}` });
    }
  }
  return shuffle(deck);
}

function drawFromTrainDeck(
  deck: TrainColor[],
  discard: TrainColor[],
  count: number
): { drawn: TrainColor[]; deck: TrainColor[]; discard: TrainColor[] } {
  let d = [...deck];
  let disc = [...discard];
  const drawn: TrainColor[] = [];

  for (let i = 0; i < count; i++) {
    if (d.length === 0 && disc.length > 0) {
      d = shuffle(disc);
      disc = [];
    }
    if (d.length === 0) break;
    drawn.push(d.pop()!);
  }

  return { drawn, deck: d, discard: disc };
}

function addLog(
  logs: ActionLogEntry[],
  player: Player,
  message: string
): ActionLogEntry[] {
  const entry: ActionLogEntry = {
    id: uid(),
    playerName: player.name,
    playerColor: player.colorHex,
    message,
    timestamp: Date.now(),
  };
  return [entry, ...logs].slice(0, 40);
}

export interface PlayerSetupInput {
  name: string;
  colorId: string;
}

export function createNewGame(playersInput: PlayerSetupInput[]): GameState {
  let trainDeck = createTrainDeck();
  const trainDiscard: TrainColor[] = [];
  const missionDeck = shuffle([...DESTINATION_MISSIONS]);
  const eventDeck = createEventDeck();

  const players: Player[] = playersInput.map((p, idx) => {
    const colorObj =
      PLAYER_COLORS.find((c) => c.id === p.colorId) ??
      PLAYER_COLORS[idx % PLAYER_COLORS.length];
    const handRes = drawFromTrainDeck(trainDeck, trainDiscard, STARTING_HAND_SIZE);
    trainDeck = handRes.deck;

    const missions = missionDeck.splice(0, STARTING_MISSIONS);

    return {
      id: `p-${idx + 1}-${uid()}`,
      name: p.name.trim() || `Player ${idx + 1}`,
      colorId: colorObj.id,
      colorHex: colorObj.hex,
      trainsRemaining: STARTING_TRAINS,
      hand: handRes.drawn,
      missions,
      completedMissionIds: [],
      completedRoadTripIds: [],
      claimedRouteIds: [],
      routePoints: 0,
      nbaCityBonus: 0,
      roadTripBonus: 0,
      eventBonus: 0,
      activeEvent: null,
    };
  });

  const faceUpRes = drawFromTrainDeck(trainDeck, trainDiscard, FACE_UP_COUNT);
  trainDeck = faceUpRes.deck;

  return {
    id: `game-${Date.now()}-${uid()}`,
    startedAt: Date.now(),
    players,
    currentPlayerIndex: 0,
    turnNumber: 1,
    turnState: 'choosing',
    trainDeck,
    trainDiscard,
    faceUpCards: faceUpRes.drawn,
    missionDeck,
    pendingMissions: [],
    eventDeck,
    eventDiscard: [],
    claimedRoutes: {},
    finalRoundTriggeredBy: null,
    finalRoundTurnsLeft: null,
    isFinished: false,
    lastEventBanner: null,
    logs: [
      {
        id: uid(),
        playerName: 'Game',
        playerColor: '#f59e0b',
        message: `USA Rail Quest started with ${players.length} players!`,
        timestamp: Date.now(),
      },
    ],
  };
}

/**
 * Graph connectivity check for a player's claimed routes
 */
export function buildAdjacency(claimedRouteIds: string[]): Record<string, string[]> {
  const adj: Record<string, string[]> = {};
  const routeSet = new Set(claimedRouteIds);
  for (const r of ROUTES) {
    if (!routeSet.has(r.id)) continue;
    if (!adj[r.from]) adj[r.from] = [];
    if (!adj[r.to]) adj[r.to] = [];
    adj[r.from].push(r.to);
    adj[r.to].push(r.from);
  }
  return adj;
}

export function areCitiesConnected(
  claimedRouteIds: string[],
  startCity: string,
  endCity: string
): boolean {
  if (startCity === endCity) return true;
  const adj = buildAdjacency(claimedRouteIds);
  if (!adj[startCity]) return false;

  const visited = new Set<string>([startCity]);
  const queue = [startCity];
  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr === endCity) return true;
    for (const next of adj[curr] ?? []) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return false;
}

export function isRoadTripCompleted(
  claimedRouteIds: string[],
  cities: string[]
): boolean {
  if (cities.length < 2) return true;
  const base = cities[0];
  return cities.slice(1).every((c) => areCitiesConnected(claimedRouteIds, base, c));
}

export function countConnectedNbaCities(claimedRouteIds: string[]): number {
  const routeSet = new Set(claimedRouteIds);
  const nbaCities = new Set<string>();
  for (const r of ROUTES) {
    if (!routeSet.has(r.id)) continue;
    if (CITY_MAP[r.from]?.isNBA) nbaCities.add(r.from);
    if (CITY_MAP[r.to]?.isNBA) nbaCities.add(r.to);
  }
  return nbaCities.size;
}

export function getRouteEffectiveCost(route: Route, player: Player): number {
  const touchesNba = CITY_MAP[route.from]?.isNBA || CITY_MAP[route.to]?.isNBA;
  if (player.activeEvent?.type === 'home_court' && touchesNba) {
    return Math.max(1, route.length - 1);
  }
  return route.length;
}

export function getValidColorsForRoute(
  player: Player,
  route: Route
): TrainColor[] {
  const needed = getRouteEffectiveCost(route, player);
  const wildCount = player.hand.filter((c) => c === 'wild').length;

  if (route.color !== 'gray') {
    const colorCount = player.hand.filter((c) => c === route.color).length;
    return colorCount + wildCount >= needed ? [route.color] : [];
  }

  const valid: TrainColor[] = [];
  for (const c of NON_WILD_COLORS) {
    const count = player.hand.filter((card) => card === c).length;
    if (count > 0 && count + wildCount >= needed) {
      valid.push(c);
    }
  }
  if (valid.length === 0 && wildCount >= needed) {
    valid.push('wild');
  }
  return valid;
}

export function canClaimRoute(
  player: Player,
  route: Route,
  claimedRoutes: Record<string, string>
): boolean {
  if (claimedRoutes[route.id]) return false;
  if (player.trainsRemaining < route.length) return false;
  return getValidColorsForRoute(player, route).length > 0;
}

function advanceTurn(state: GameState): GameState {
  let finalTriggeredBy = state.finalRoundTriggeredBy;
  let finalTurnsLeft = state.finalRoundTurnsLeft;
  const currPlayer = state.players[state.currentPlayerIndex];

  if (finalTriggeredBy === null && currPlayer.trainsRemaining <= 2) {
    finalTriggeredBy = currPlayer.id;
    finalTurnsLeft = state.players.length;
  } else if (finalTurnsLeft !== null) {
    finalTurnsLeft -= 1;
  }

  if (finalTurnsLeft !== null && finalTurnsLeft <= 0) {
    return {
      ...state,
      finalRoundTriggeredBy: finalTriggeredBy,
      finalRoundTurnsLeft: 0,
      isFinished: true,
      turnState: 'choosing',
    };
  }

  const nextIndex = (state.currentPlayerIndex + 1) % state.players.length;
  return {
    ...state,
    currentPlayerIndex: nextIndex,
    turnNumber: nextIndex === 0 ? state.turnNumber + 1 : state.turnNumber,
    turnState: 'choosing',
    finalRoundTriggeredBy: finalTriggeredBy,
    finalRoundTurnsLeft: finalTurnsLeft,
  };
}

export function drawFaceUpCard(state: GameState, index: number): GameState {
  if (state.isFinished) return state;
  if (state.turnState !== 'choosing' && state.turnState !== 'drawing_second') {
    return state;
  }
  const card = state.faceUpCards[index];
  if (!card) return state;
  // Cannot take face-up wild as second card
  if (state.turnState === 'drawing_second' && card === 'wild') {
    return state;
  }

  const players = state.players.map((p, idx) =>
    idx === state.currentPlayerIndex ? { ...p, hand: [...p.hand, card] } : p
  );

  const refill = drawFromTrainDeck(state.trainDeck, state.trainDiscard, 1);
  const faceUpCards = [...state.faceUpCards];
  if (refill.drawn.length > 0) {
    faceUpCards[index] = refill.drawn[0];
  } else {
    faceUpCards.splice(index, 1);
  }

  const currPlayer = players[state.currentPlayerIndex];
  const logs = addLog(
    state.logs,
    currPlayer,
    `drew a ${card.toUpperCase()} train card from the market.`
  );

  const nextState: GameState = {
    ...state,
    players,
    trainDeck: refill.deck,
    trainDiscard: refill.discard,
    faceUpCards,
    lastEventBanner: null,
    logs,
  };

  if (card === 'wild' || state.turnState === 'drawing_second') {
    return advanceTurn(nextState);
  }

  return {
    ...nextState,
    turnState: 'drawing_second',
  };
}

export function drawDeckCard(state: GameState): GameState {
  if (state.isFinished) return state;
  if (state.turnState !== 'choosing' && state.turnState !== 'drawing_second') {
    return state;
  }

  const res = drawFromTrainDeck(state.trainDeck, state.trainDiscard, 1);
  if (res.drawn.length === 0) return state;

  const card = res.drawn[0];
  const players = state.players.map((p, idx) =>
    idx === state.currentPlayerIndex ? { ...p, hand: [...p.hand, card] } : p
  );

  const currPlayer = players[state.currentPlayerIndex];
  const logs = addLog(state.logs, currPlayer, `drew a train card from the deck.`);

  const nextState: GameState = {
    ...state,
    players,
    trainDeck: res.deck,
    trainDiscard: res.discard,
    lastEventBanner: null,
    logs,
  };

  if (state.turnState === 'drawing_second') {
    return advanceTurn(nextState);
  }

  return {
    ...nextState,
    turnState: 'drawing_second',
  };
}

export function claimRoute(
  state: GameState,
  routeId: string,
  chosenColor?: TrainColor
): GameState {
  if (state.isFinished || state.turnState !== 'choosing') return state;
  const route = ROUTES.find((r) => r.id === routeId);
  if (!route) return state;

  const player = state.players[state.currentPlayerIndex];
  if (!canClaimRoute(player, route, state.claimedRoutes)) return state;

  const validColors = getValidColorsForRoute(player, route);
  const payColor =
    chosenColor && validColors.includes(chosenColor)
      ? chosenColor
      : validColors[0];
  if (!payColor) return state;

  const needed = getRouteEffectiveCost(route, player);
  const newHand = [...player.hand];
  const spent: TrainColor[] = [];

  // Spend non-wild matching cards first
  if (payColor !== 'wild') {
    for (let i = newHand.length - 1; i >= 0 && spent.length < needed; i--) {
      if (newHand[i] === payColor) {
        spent.push(newHand.splice(i, 1)[0]);
      }
    }
  }
  // Fill remainder with wilds
  for (let i = newHand.length - 1; i >= 0 && spent.length < needed; i--) {
    if (newHand[i] === 'wild') {
      spent.push(newHand.splice(i, 1)[0]);
    }
  }

  const basePoints = ROUTE_POINTS_BY_LENGTH[route.length] ?? route.length;
  const fromCity = CITY_MAP[route.from];
  const toCity = CITY_MAP[route.to];
  const nbaCount = (fromCity?.isNBA ? 1 : 0) + (toCity?.isNBA ? 1 : 0);
  const nbaBonus = nbaCount === 2 ? 2 : nbaCount === 1 ? 1 : 0;

  let activeEvent = player.activeEvent;
  let eventBonusAdd = 0;
  let bannerParts: string[] = [];

  if (activeEvent?.type === 'double_points') {
    eventBonusAdd += Math.min(7, basePoints);
    bannerParts.push(`Double Points (+${Math.min(7, basePoints)})`);
    activeEvent = null;
  } else if (activeEvent?.type === 'home_court' && nbaCount > 0) {
    bannerParts.push('Home Court (-1 card)');
    activeEvent = null;
  }

  const newClaimedRouteIds = [...player.claimedRouteIds, route.id];

  // Check newly completed Destination Missions
  const completedMissionIds = [...player.completedMissionIds];
  for (const m of player.missions) {
    if (
      !completedMissionIds.includes(m.id) &&
      areCitiesConnected(newClaimedRouteIds, m.from, m.to)
    ) {
      completedMissionIds.push(m.id);
      bannerParts.push(
        `Mission Complete: ${CITY_MAP[m.from]?.shortName ?? CITY_MAP[m.from]?.name} → ${CITY_MAP[m.to]?.shortName ?? CITY_MAP[m.to]?.name}!`
      );
    }
  }

  // Check newly completed NBA Road Trips
  const completedRoadTripIds = [...player.completedRoadTripIds];
  let roadTripBonusAdd = 0;
  for (const rt of NBA_ROAD_TRIPS) {
    if (
      !completedRoadTripIds.includes(rt.id) &&
      isRoadTripCompleted(newClaimedRouteIds, rt.cities)
    ) {
      completedRoadTripIds.push(rt.id);
      roadTripBonusAdd += rt.bonusPoints;
      bannerParts.push(`NBA Road Trip: ${rt.name} (+${rt.bonusPoints})`);
      if (activeEvent?.type === 'road_trip_bonus') {
        eventBonusAdd += 4;
        bannerParts.push('Road Trip Event (+4)');
        activeEvent = null;
      }
    }
  }

  const updatedPlayer: Player = {
    ...player,
    hand: newHand,
    trainsRemaining: player.trainsRemaining - route.length,
    claimedRouteIds: newClaimedRouteIds,
    completedMissionIds,
    completedRoadTripIds,
    routePoints: player.routePoints + basePoints,
    nbaCityBonus: player.nbaCityBonus + nbaBonus,
    roadTripBonus: player.roadTripBonus + roadTripBonusAdd,
    eventBonus: player.eventBonus + eventBonusAdd,
    activeEvent,
  };

  const players = state.players.map((p, idx) =>
    idx === state.currentPlayerIndex ? updatedPlayer : p
  );

  const logs = addLog(
    state.logs,
    updatedPlayer,
    `claimed ${fromCity?.shortName ?? fromCity?.name} – ${toCity?.shortName ?? toCity?.name} (+${basePoints} pts${nbaBonus > 0 ? `, +${nbaBonus} NBA` : ''}).`
  );

  return advanceTurn({
    ...state,
    players,
    trainDiscard: [...state.trainDiscard, ...spent],
    claimedRoutes: { ...state.claimedRoutes, [route.id]: player.id },
    lastEventBanner: bannerParts.length > 0 ? bannerParts.join(' • ') : null,
    logs,
  });
}

export function startDrawMissions(state: GameState): GameState {
  if (state.isFinished || state.turnState !== 'choosing') return state;
  if (state.missionDeck.length === 0) return state;

  const deck = [...state.missionDeck];
  const pending = deck.splice(0, Math.min(2, deck.length));

  return {
    ...state,
    missionDeck: deck,
    pendingMissions: pending,
    turnState: 'picking_missions',
  };
}

export function confirmKeepMissions(
  state: GameState,
  keptIds: string[]
): GameState {
  if (state.turnState !== 'picking_missions' || keptIds.length === 0) {
    return state;
  }

  const kept = state.pendingMissions.filter((m) => keptIds.includes(m.id));
  const returned = state.pendingMissions.filter((m) => !keptIds.includes(m.id));
  const player = state.players[state.currentPlayerIndex];

  const completedMissionIds = [...player.completedMissionIds];
  for (const m of kept) {
    if (
      !completedMissionIds.includes(m.id) &&
      areCitiesConnected(player.claimedRouteIds, m.from, m.to)
    ) {
      completedMissionIds.push(m.id);
    }
  }

  const updatedPlayer: Player = {
    ...player,
    missions: [...player.missions, ...kept],
    completedMissionIds,
  };

  const players = state.players.map((p, idx) =>
    idx === state.currentPlayerIndex ? updatedPlayer : p
  );

  const logs = addLog(
    state.logs,
    updatedPlayer,
    `kept ${kept.length} new destination mission${kept.length > 1 ? 's' : ''}.`
  );

  return advanceTurn({
    ...state,
    players,
    missionDeck: [...state.missionDeck, ...returned],
    pendingMissions: [],
    lastEventBanner: null,
    logs,
  });
}

export function drawEventCard(state: GameState): GameState {
  if (state.isFinished || state.turnState !== 'choosing') return state;

  let deck = [...state.eventDeck];
  let discard = [...state.eventDiscard];
  if (deck.length === 0 && discard.length > 0) {
    deck = shuffle(discard);
    discard = [];
  }
  if (deck.length === 0) return state;

  const card = deck.pop()!;
  let trainDeck = state.trainDeck;
  let trainDiscard = state.trainDiscard;
  const player = state.players[state.currentPlayerIndex];
  let updatedPlayer: Player = { ...player };
  let banner = `Event: ${card.name} — ${card.shortEffect}`;

  if (card.type === 'wild_card') {
    updatedPlayer.hand = [...updatedPlayer.hand, 'wild'];
    discard.push(card);
  } else if (card.type === 'fast_break') {
    const res = drawFromTrainDeck(trainDeck, trainDiscard, 2);
    trainDeck = res.deck;
    trainDiscard = res.discard;
    updatedPlayer.hand = [...updatedPlayer.hand, ...res.drawn];
    discard.push(card);
  } else if (card.type === 'overtime_bonus') {
    const hasNbaRoute = updatedPlayer.claimedRouteIds.some((rid) => {
      const r = ROUTES.find((x) => x.id === rid);
      return r && (CITY_MAP[r.from]?.isNBA || CITY_MAP[r.to]?.isNBA);
    });
    if (hasNbaRoute) {
      updatedPlayer.eventBonus += 4;
      banner = 'Overtime Bonus: +4 pts!';
    } else {
      banner = 'Overtime Bonus: No NBA routes yet (+0 pts).';
    }
    discard.push(card);
  } else if (card.type === 'road_trip_bonus' && updatedPlayer.completedRoadTripIds.length > 0) {
    updatedPlayer.eventBonus += 3;
    banner = 'Road Trip Bonus: +3 pts for completed NBA Road Trip!';
    discard.push(card);
  } else {
    // Persistent until triggered (double_points, home_court, or road_trip_bonus)
    if (updatedPlayer.activeEvent) {
      discard.push(updatedPlayer.activeEvent);
    }
    updatedPlayer.activeEvent = card;
  }

  const players = state.players.map((p, idx) =>
    idx === state.currentPlayerIndex ? updatedPlayer : p
  );

  const logs = addLog(state.logs, updatedPlayer, `drew Event Card: ${card.name}.`);

  return advanceTurn({
    ...state,
    players,
    trainDeck,
    trainDiscard,
    eventDeck: deck,
    eventDiscard: discard,
    lastEventBanner: banner,
    logs,
  });
}

export function getPlayerLiveScore(player: Player): number {
  return (
    player.routePoints +
    player.nbaCityBonus +
    player.roadTripBonus +
    player.eventBonus
  );
}

export function calculateFinalScores(state: GameState): FinalPlayerScore[] {
  const nbaCounts = state.players.map((p) =>
    countConnectedNbaCities(p.claimedRouteIds)
  );
  const maxNba = Math.max(0, ...nbaCounts);

  const results: FinalPlayerScore[] = state.players.map((p, idx) => {
    const completedMissions = p.missions.filter((m) =>
      areCitiesConnected(p.claimedRouteIds, m.from, m.to)
    );
    const failedMissions = p.missions.filter(
      (m) => !areCitiesConnected(p.claimedRouteIds, m.from, m.to)
    );

    const missionPoints = completedMissions.reduce((s, m) => s + m.points, 0);
    // Balanced penalty: half of uncompleted mission value
    const missionPenalty = failedMissions.reduce(
      (s, m) => s + Math.floor(m.points / 2),
      0
    );

    const completedRoadTrips = NBA_ROAD_TRIPS.filter((rt) =>
      p.completedRoadTripIds.includes(rt.id)
    );

    const nbaCitiesConnected = nbaCounts[idx];
    const nbaNetworkBonus =
      maxNba >= 3 && nbaCitiesConnected === maxNba ? 8 : 0;

    const totalScore =
      p.routePoints +
      missionPoints -
      missionPenalty +
      p.nbaCityBonus +
      p.roadTripBonus +
      p.eventBonus +
      nbaNetworkBonus;

    return {
      playerId: p.id,
      name: p.name,
      colorHex: p.colorHex,
      routePoints: p.routePoints,
      missionPoints,
      missionPenalty,
      nbaCityBonus: p.nbaCityBonus,
      roadTripBonus: p.roadTripBonus,
      eventBonus: p.eventBonus,
      nbaNetworkBonus,
      totalScore,
      completedMissions,
      failedMissions,
      completedRoadTrips,
      nbaCitiesConnected,
    };
  });

  return results.sort((a, b) => b.totalScore - a.totalScore);
}

export function getCityDisplayName(cityId: string): string {
  const c = CITIES.find((x) => x.id === cityId);
  return c ? c.shortName ?? c.name : cityId;
}
