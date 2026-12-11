export type TrainColor =
  | 'red'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'orange'
  | 'purple'
  | 'white'
  | 'wild';

export type RouteColor = Exclude<TrainColor, 'wild'> | 'gray';

export interface City {
  id: string;
  name: string;
  shortName?: string;
  state: string;
  x: number;
  y: number;
  isNBA: boolean;
  teams?: string[];
  /** Label offset in SVG units to prevent overlap */
  labelDx?: number;
  labelDy?: number;
  labelAnchor?: 'start' | 'middle' | 'end';
}

export interface Route {
  id: string;
  from: string;
  to: string;
  length: number;
  color: RouteColor;
  /** Perpendicular curve offset in SVG units to keep routes clean and non-overlapping */
  curveOffset?: number;
}

export interface DestinationMission {
  id: string;
  from: string;
  to: string;
  points: number;
}

export interface NbaRoadTrip {
  id: string;
  name: string;
  cities: string[];
  bonusPoints: number;
  description: string;
}

export type EventCardType =
  | 'double_points'
  | 'home_court'
  | 'overtime_bonus'
  | 'road_trip_bonus'
  | 'wild_card'
  | 'fast_break';

export interface EventCard {
  id: string;
  type: EventCardType;
  name: string;
  description: string;
  shortEffect: string;
}

export interface PlayerColorOption {
  id: string;
  name: string;
  hex: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
}

export interface Player {
  id: string;
  name: string;
  colorId: string;
  colorHex: string;
  trainsRemaining: number;
  hand: TrainColor[];
  missions: DestinationMission[];
  completedMissionIds: string[];
  completedRoadTripIds: string[];
  claimedRouteIds: string[];
  routePoints: number;
  nbaCityBonus: number;
  roadTripBonus: number;
  eventBonus: number;
  activeEvent: EventCard | null;
}

export type TurnActionState =
  | 'choosing'       // Start of turn: can draw cards, claim route, draw missions, or draw event
  | 'drawing_second' // Drew 1 non-wild train card, must draw 1 more
  | 'picking_missions'; // Drew new destination missions, must keep at least 1

export interface ActionLogEntry {
  id: string;
  playerName: string;
  playerColor: string;
  message: string;
  timestamp: number;
}

export interface GameState {
  id: string;
  startedAt: number;
  players: Player[];
  currentPlayerIndex: number;
  turnNumber: number;
  turnState: TurnActionState;
  trainDeck: TrainColor[];
  trainDiscard: TrainColor[];
  faceUpCards: TrainColor[];
  missionDeck: DestinationMission[];
  pendingMissions: DestinationMission[];
  eventDeck: EventCard[];
  eventDiscard: EventCard[];
  /** routeId -> playerId */
  claimedRoutes: Record<string, string>;
  finalRoundTriggeredBy: string | null;
  finalRoundTurnsLeft: number | null;
  isFinished: boolean;
  lastEventBanner: string | null;
  logs: ActionLogEntry[];
}

export interface FinalPlayerScore {
  playerId: string;
  name: string;
  colorHex: string;
  routePoints: number;
  missionPoints: number;
  missionPenalty: number;
  nbaCityBonus: number;
  roadTripBonus: number;
  eventBonus: number;
  nbaNetworkBonus: number;
  totalScore: number;
  completedMissions: DestinationMission[];
  failedMissions: DestinationMission[];
  completedRoadTrips: NbaRoadTrip[];
  nbaCitiesConnected: number;
}

export interface GameHistoryEntry {
  id: string;
  date: number;
  winnerName: string;
  winnerColor: string;
  winnerScore: number;
  players: {
    name: string;
    colorHex: string;
    score: number;
  }[];
  turns: number;
}
