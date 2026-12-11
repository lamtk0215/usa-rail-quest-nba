import { DestinationMission, NbaRoadTrip, EventCard } from '../types/game';

export const DESTINATION_MISSIONS: DestinationMission[] = [
  // Short / Regional (5-8 pts)
  { id: 'm-bos-phi', from: 'boston', to: 'philadelphia', points: 6 },
  { id: 'm-ny-cle', from: 'new_york', to: 'cleveland', points: 7 },
  { id: 'm-chi-atl', from: 'chicago', to: 'atlanta', points: 8 },
  { id: 'm-dal-no', from: 'dallas', to: 'new_orleans', points: 6 },
  { id: 'm-la-slc', from: 'los_angeles', to: 'salt_lake_city', points: 7 },
  { id: 'm-por-sf', from: 'portland', to: 'sf_bay', points: 6 },
  { id: 'm-mia-cha', from: 'miami', to: 'charlotte', points: 7 },
  { id: 'm-det-mem', from: 'detroit', to: 'memphis', points: 7 },

  // Medium (9-13 pts)
  { id: 'm-den-chi', from: 'denver', to: 'chicago', points: 10 },
  { id: 'm-phx-dal', from: 'phoenix', to: 'dallas', points: 10 },
  { id: 'm-min-hou', from: 'minneapolis', to: 'houston', points: 12 },
  { id: 'm-atl-bos', from: 'atlanta', to: 'boston', points: 11 },
  { id: 'm-sea-den', from: 'seattle', to: 'denver', points: 11 },
  { id: 'm-sf-den', from: 'sf_bay', to: 'denver', points: 10 },
  { id: 'm-okc-bkn', from: 'okc', to: 'brooklyn', points: 13 },
  { id: 'm-sa-orl', from: 'san_antonio', to: 'orlando', points: 11 },
  { id: 'm-mil-mia', from: 'milwaukee', to: 'miami', points: 13 },
  { id: 'm-ind-phx', from: 'indianapolis', to: 'phoenix', points: 13 },

  // Cross-Country (14-20 pts)
  { id: 'm-la-ny', from: 'los_angeles', to: 'new_york', points: 20 },
  { id: 'm-sea-mia', from: 'seattle', to: 'miami', points: 20 },
  { id: 'm-sf-bos', from: 'sf_bay', to: 'boston', points: 19 },
  { id: 'm-por-atl', from: 'portland', to: 'atlanta', points: 17 },
  { id: 'm-la-chi', from: 'los_angeles', to: 'chicago', points: 15 },
  { id: 'm-sd-bkn', from: 'san_diego', to: 'brooklyn', points: 19 },
];

export const NBA_ROAD_TRIPS: NbaRoadTrip[] = [
  {
    id: 'rt-east',
    name: 'Atlantic Division Swing',
    cities: ['new_york', 'boston', 'philadelphia'],
    bonusPoints: 10,
    description: 'Connect New York, Boston, and Philadelphia in one network.',
  },
  {
    id: 'rt-west',
    name: 'Desert & Mountain Swing',
    cities: ['los_angeles', 'phoenix', 'denver'],
    bonusPoints: 12,
    description: 'Connect Los Angeles, Phoenix, and Denver in one network.',
  },
  {
    id: 'rt-midwest',
    name: 'Midwest Rivalry Tour',
    cities: ['chicago', 'milwaukee', 'minneapolis'],
    bonusPoints: 10,
    description: 'Connect Chicago, Milwaukee, and Minneapolis in one network.',
  },
  {
    id: 'rt-southeast',
    name: 'Southeast Tour',
    cities: ['miami', 'orlando', 'atlanta'],
    bonusPoints: 10,
    description: 'Connect Miami, Orlando, and Atlanta in one network.',
  },
  {
    id: 'rt-texas',
    name: 'Texas Triangle',
    cities: ['dallas', 'houston', 'san_antonio'],
    bonusPoints: 10,
    description: 'Connect Dallas, Houston, and San Antonio in one network.',
  },
  {
    id: 'rt-pacific',
    name: 'Pacific Coast Run',
    cities: ['portland', 'sacramento', 'sf_bay', 'los_angeles'],
    bonusPoints: 14,
    description: 'Connect Portland, Sacramento, SF Bay Area, and Los Angeles.',
  },
];

export const EVENT_CARD_TEMPLATES: Omit<EventCard, 'id'>[] = [
  {
    type: 'double_points',
    name: 'Double Points',
    description: 'Your next claimed route scores 2× base route points (capped at +7 bonus).',
    shortEffect: '2× next route pts (max +7)',
  },
  {
    type: 'home_court',
    name: 'Home Court Advantage',
    description: 'Claim any route touching an NBA city using 1 fewer train card (min 1).',
    shortEffect: '-1 card on next NBA route',
  },
  {
    type: 'overtime_bonus',
    name: 'Overtime Bonus',
    description: 'Score +4 instant bonus points if you already control at least 1 NBA city route.',
    shortEffect: '+4 instant pts (if 1+ NBA route)',
  },
  {
    type: 'road_trip_bonus',
    name: 'Road Trip Bonus',
    description: 'Gain +4 bonus points on your next NBA Road Trip (or +3 now if you already completed one).',
    shortEffect: '+4 pts on Road Trip',
  },
  {
    type: 'wild_card',
    name: 'Wild Card',
    description: 'Add 1 Wild locomotive card directly to your hand.',
    shortEffect: '+1 Wild card to hand',
  },
  {
    type: 'fast_break',
    name: 'Fast Break',
    description: 'Draw 2 train cards from the deck immediately.',
    shortEffect: 'Draw 2 train cards',
  },
];
