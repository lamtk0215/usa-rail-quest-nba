import { City, Route, PlayerColorOption, TrainColor, RouteColor } from '../types/game';

export const MAP_WIDTH = 1200;
export const MAP_HEIGHT = 720;

/**
 * Original simplified continental USA silhouette SVG path (viewBox 0 0 1200 720)
 */
export const USA_OUTLINE_PATH = `
  M 118,74
  L 185,78 L 285,84 L 410,92 L 540,98 L 645,105 L 705,132 L 748,148
  L 815,155 L 875,165 L 935,148 L 998,125 L 1055,104 L 1098,92
  L 1126,125 L 1110,168 L 1085,198 L 1072,226 L 1042,248 L 1022,276
  L 1004,316 L 982,356 L 962,398 L 935,442 L 916,492 L 928,546
  L 945,602 L 924,638 L 892,630 L 872,580 L 856,528 L 818,524
  L 765,532 L 718,554 L 682,566 L 640,564 L 598,588 L 570,636
  L 538,632 L 512,592 L 478,568 L 432,562 L 385,546 L 330,536
  L 260,524 L 210,506 L 166,482 L 136,442 L 108,386 L 86,326
  L 74,262 L 82,196 L 96,136 Z
`;

/**
 * 27 distinct US NBA franchise markets + 8 connecting railway cities = 35 cities
 */
export const CITIES: City[] = [
  // Pacific Northwest & West Coast
  { id: 'seattle', name: 'Seattle', state: 'WA', x: 132, y: 112, isNBA: false, labelDx: 0, labelDy: -16, labelAnchor: 'middle' },
  { id: 'portland', name: 'Portland', state: 'OR', x: 116, y: 174, isNBA: true, teams: ['Trail Blazers'], labelDx: -14, labelDy: 4, labelAnchor: 'end' },
  { id: 'sacramento', name: 'Sacramento', state: 'CA', x: 146, y: 274, isNBA: true, teams: ['Kings'], labelDx: 14, labelDy: -8, labelAnchor: 'start' },
  { id: 'sf_bay', name: 'San Francisco Bay Area', shortName: 'SF Bay Area', state: 'CA', x: 96, y: 314, isNBA: true, teams: ['Warriors'], labelDx: -12, labelDy: 18, labelAnchor: 'start' },
  { id: 'los_angeles', name: 'Los Angeles', state: 'CA', x: 152, y: 422, isNBA: true, teams: ['Lakers', 'Clippers'], labelDx: -12, labelDy: 16, labelAnchor: 'end' },
  { id: 'san_diego', name: 'San Diego', state: 'CA', x: 182, y: 478, isNBA: false, labelDx: 0, labelDy: 20, labelAnchor: 'middle' },

  // Mountain & Southwest
  { id: 'las_vegas', name: 'Las Vegas', state: 'NV', x: 230, y: 382, isNBA: false, labelDx: 0, labelDy: -14, labelAnchor: 'middle' },
  { id: 'salt_lake_city', name: 'Salt Lake City', state: 'UT', x: 302, y: 278, isNBA: true, teams: ['Jazz'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },
  { id: 'phoenix', name: 'Phoenix', state: 'AZ', x: 288, y: 468, isNBA: true, teams: ['Suns'], labelDx: 0, labelDy: 22, labelAnchor: 'middle' },
  { id: 'denver', name: 'Denver', state: 'CO', x: 428, y: 318, isNBA: true, teams: ['Nuggets'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },

  // Plains & Texas
  { id: 'minneapolis', name: 'Minneapolis', state: 'MN', x: 598, y: 166, isNBA: true, teams: ['Timberwolves'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },
  { id: 'kansas_city', name: 'Kansas City', state: 'MO', x: 564, y: 332, isNBA: false, labelDx: 0, labelDy: -14, labelAnchor: 'middle' },
  { id: 'okc', name: 'Oklahoma City', shortName: 'OKC', state: 'OK', x: 544, y: 428, isNBA: true, teams: ['Thunder'], labelDx: -14, labelDy: -8, labelAnchor: 'end' },
  { id: 'dallas', name: 'Dallas', state: 'TX', x: 556, y: 500, isNBA: true, teams: ['Mavericks'], labelDx: -14, labelDy: 4, labelAnchor: 'end' },
  { id: 'san_antonio', name: 'San Antonio', state: 'TX', x: 518, y: 584, isNBA: true, teams: ['Spurs'], labelDx: -14, labelDy: 6, labelAnchor: 'end' },
  { id: 'houston', name: 'Houston', state: 'TX', x: 606, y: 572, isNBA: true, teams: ['Rockets'], labelDx: 14, labelDy: 10, labelAnchor: 'start' },

  // Midwest & Great Lakes
  { id: 'milwaukee', name: 'Milwaukee', state: 'WI', x: 696, y: 192, isNBA: true, teams: ['Bucks'], labelDx: 14, labelDy: -6, labelAnchor: 'start' },
  { id: 'chicago', name: 'Chicago', state: 'IL', x: 702, y: 254, isNBA: true, teams: ['Bulls'], labelDx: -14, labelDy: 4, labelAnchor: 'end' },
  { id: 'st_louis', name: 'St. Louis', state: 'MO', x: 660, y: 344, isNBA: false, labelDx: 0, labelDy: 19, labelAnchor: 'middle' },
  { id: 'indianapolis', name: 'Indianapolis', state: 'IN', x: 748, y: 310, isNBA: true, teams: ['Pacers'], labelDx: 14, labelDy: 4, labelAnchor: 'start' },
  { id: 'detroit', name: 'Detroit', state: 'MI', x: 794, y: 218, isNBA: true, teams: ['Pistons'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },
  { id: 'cleveland', name: 'Cleveland', state: 'OH', x: 834, y: 266, isNBA: true, teams: ['Cavaliers'], labelDx: 0, labelDy: -16, labelAnchor: 'middle' },

  // South & Southeast
  { id: 'memphis', name: 'Memphis', state: 'TN', x: 678, y: 424, isNBA: true, teams: ['Grizzlies'], labelDx: -14, labelDy: 4, labelAnchor: 'end' },
  { id: 'new_orleans', name: 'New Orleans', state: 'LA', x: 698, y: 534, isNBA: true, teams: ['Pelicans'], labelDx: 0, labelDy: 22, labelAnchor: 'middle' },
  { id: 'nashville', name: 'Nashville', state: 'TN', x: 760, y: 404, isNBA: false, labelDx: 0, labelDy: -14, labelAnchor: 'middle' },
  { id: 'atlanta', name: 'Atlanta', state: 'GA', x: 826, y: 454, isNBA: true, teams: ['Hawks'], labelDx: 14, labelDy: 4, labelAnchor: 'start' },
  { id: 'charlotte', name: 'Charlotte', state: 'NC', x: 904, y: 404, isNBA: true, teams: ['Hornets'], labelDx: 14, labelDy: 4, labelAnchor: 'start' },
  { id: 'orlando', name: 'Orlando', state: 'FL', x: 896, y: 544, isNBA: true, teams: ['Magic'], labelDx: 14, labelDy: 0, labelAnchor: 'start' },
  { id: 'miami', name: 'Miami', state: 'FL', x: 922, y: 618, isNBA: true, teams: ['Heat'], labelDx: 14, labelDy: 6, labelAnchor: 'start' },

  // Northeast & Mid-Atlantic (generously spaced for clean labels)
  { id: 'buffalo', name: 'Buffalo', state: 'NY', x: 908, y: 194, isNBA: false, labelDx: 0, labelDy: -14, labelAnchor: 'middle' },
  { id: 'pittsburgh', name: 'Pittsburgh', state: 'PA', x: 894, y: 286, isNBA: false, labelDx: -12, labelDy: 16, labelAnchor: 'end' },
  { id: 'philadelphia', name: 'Philadelphia', state: 'PA', x: 988, y: 288, isNBA: true, teams: ['76ers'], labelDx: 14, labelDy: 8, labelAnchor: 'start' },
  { id: 'new_york', name: 'New York', state: 'NY', x: 1022, y: 224, isNBA: true, teams: ['Knicks'], labelDx: -14, labelDy: -10, labelAnchor: 'end' },
  { id: 'brooklyn', name: 'Brooklyn', state: 'NY', x: 1054, y: 252, isNBA: true, teams: ['Nets'], labelDx: 14, labelDy: 4, labelAnchor: 'start' },
  { id: 'boston', name: 'Boston', state: 'MA', x: 1094, y: 166, isNBA: true, teams: ['Celtics'], labelDx: 14, labelDy: -4, labelAnchor: 'start' },
];

export const CITY_MAP: Record<string, City> = Object.fromEntries(
  CITIES.map((c) => [c.id, c])
);

export const ROUTES: Route[] = [
  // West Coast
  { id: 'sea-por', from: 'seattle', to: 'portland', length: 2, color: 'green' },
  { id: 'sea-slc', from: 'seattle', to: 'salt_lake_city', length: 4, color: 'blue', curveOffset: -18 },
  { id: 'sea-min', from: 'seattle', to: 'minneapolis', length: 5, color: 'yellow', curveOffset: -26 },
  { id: 'por-sac', from: 'portland', to: 'sacramento', length: 3, color: 'orange' },
  { id: 'por-slc', from: 'portland', to: 'salt_lake_city', length: 4, color: 'white', curveOffset: 10 },
  { id: 'sac-sfb', from: 'sacramento', to: 'sf_bay', length: 1, color: 'gray' },
  { id: 'sac-slc', from: 'sacramento', to: 'salt_lake_city', length: 3, color: 'red' },
  { id: 'sac-lv', from: 'sacramento', to: 'las_vegas', length: 3, color: 'purple' },
  { id: 'sfb-la', from: 'sf_bay', to: 'los_angeles', length: 3, color: 'blue', curveOffset: 16 },
  { id: 'la-sd', from: 'los_angeles', to: 'san_diego', length: 1, color: 'yellow' },
  { id: 'la-lv', from: 'los_angeles', to: 'las_vegas', length: 2, color: 'red' },
  { id: 'la-phx', from: 'los_angeles', to: 'phoenix', length: 3, color: 'orange', curveOffset: 12 },
  { id: 'sd-phx', from: 'san_diego', to: 'phoenix', length: 2, color: 'green' },

  // Mountain & Southwest
  { id: 'lv-slc', from: 'las_vegas', to: 'salt_lake_city', length: 3, color: 'yellow' },
  { id: 'lv-phx', from: 'las_vegas', to: 'phoenix', length: 2, color: 'white' },
  { id: 'slc-den', from: 'salt_lake_city', to: 'denver', length: 3, color: 'orange' },
  { id: 'phx-den', from: 'phoenix', to: 'denver', length: 4, color: 'purple', curveOffset: -14 },
  { id: 'phx-sa', from: 'phoenix', to: 'san_antonio', length: 5, color: 'red', curveOffset: 22 },
  { id: 'phx-okc', from: 'phoenix', to: 'okc', length: 4, color: 'blue', curveOffset: 10 },

  // Central Plains & Texas
  { id: 'den-min', from: 'denver', to: 'minneapolis', length: 4, color: 'green', curveOffset: -16 },
  { id: 'den-kc', from: 'denver', to: 'kansas_city', length: 3, color: 'white' },
  { id: 'den-okc', from: 'denver', to: 'okc', length: 3, color: 'yellow' },
  { id: 'min-kc', from: 'minneapolis', to: 'kansas_city', length: 3, color: 'purple' },
  { id: 'min-mil', from: 'minneapolis', to: 'milwaukee', length: 2, color: 'blue' },
  { id: 'kc-stl', from: 'kansas_city', to: 'st_louis', length: 2, color: 'gray' },
  { id: 'kc-okc', from: 'kansas_city', to: 'okc', length: 2, color: 'red' },
  { id: 'okc-dal', from: 'okc', to: 'dallas', length: 2, color: 'green' },
  { id: 'okc-mem', from: 'okc', to: 'memphis', length: 3, color: 'orange' },
  { id: 'dal-sa', from: 'dallas', to: 'san_antonio', length: 2, color: 'blue' },
  { id: 'dal-hou', from: 'dallas', to: 'houston', length: 2, color: 'white' },
  { id: 'dal-mem', from: 'dallas', to: 'memphis', length: 3, color: 'purple' },
  { id: 'sa-hou', from: 'san_antonio', to: 'houston', length: 2, color: 'yellow' },
  { id: 'hou-no', from: 'houston', to: 'new_orleans', length: 2, color: 'red' },

  // Midwest & Great Lakes
  { id: 'mil-chi', from: 'milwaukee', to: 'chicago', length: 1, color: 'green' },
  { id: 'mil-det', from: 'milwaukee', to: 'detroit', length: 2, color: 'orange', curveOffset: -14 },
  { id: 'chi-stl', from: 'chicago', to: 'st_louis', length: 2, color: 'blue' },
  { id: 'chi-ind', from: 'chicago', to: 'indianapolis', length: 2, color: 'red' },
  { id: 'chi-det', from: 'chicago', to: 'detroit', length: 2, color: 'yellow' },
  { id: 'stl-ind', from: 'st_louis', to: 'indianapolis', length: 2, color: 'white' },
  { id: 'stl-mem', from: 'st_louis', to: 'memphis', length: 2, color: 'green' },
  { id: 'stl-nas', from: 'st_louis', to: 'nashville', length: 2, color: 'orange' },
  { id: 'ind-nas', from: 'indianapolis', to: 'nashville', length: 2, color: 'purple' },
  { id: 'ind-cle', from: 'indianapolis', to: 'cleveland', length: 2, color: 'blue' },
  { id: 'det-cle', from: 'detroit', to: 'cleveland', length: 1, color: 'gray' },
  { id: 'det-buf', from: 'detroit', to: 'buffalo', length: 3, color: 'red', curveOffset: -12 },
  { id: 'cle-buf', from: 'cleveland', to: 'buffalo', length: 2, color: 'white' },
  { id: 'cle-pit', from: 'cleveland', to: 'pittsburgh', length: 1, color: 'yellow' },

  // South & Southeast
  { id: 'mem-no', from: 'memphis', to: 'new_orleans', length: 3, color: 'blue' },
  { id: 'mem-nas', from: 'memphis', to: 'nashville', length: 2, color: 'yellow' },
  { id: 'mem-atl', from: 'memphis', to: 'atlanta', length: 3, color: 'white', curveOffset: 10 },
  { id: 'no-atl', from: 'new_orleans', to: 'atlanta', length: 3, color: 'orange' },
  { id: 'no-orl', from: 'new_orleans', to: 'orlando', length: 4, color: 'purple', curveOffset: 14 },
  { id: 'nas-atl', from: 'nashville', to: 'atlanta', length: 2, color: 'red' },
  { id: 'nas-cha', from: 'nashville', to: 'charlotte', length: 3, color: 'green' },
  { id: 'atl-cha', from: 'atlanta', to: 'charlotte', length: 2, color: 'blue' },
  { id: 'atl-orl', from: 'atlanta', to: 'orlando', length: 2, color: 'yellow' },
  { id: 'orl-mia', from: 'orlando', to: 'miami', length: 2, color: 'red' },
  { id: 'cha-pit', from: 'charlotte', to: 'pittsburgh', length: 3, color: 'purple' },
  { id: 'cha-phi', from: 'charlotte', to: 'philadelphia', length: 3, color: 'orange', curveOffset: 12 },

  // Northeast Corridor
  { id: 'buf-pit', from: 'buffalo', to: 'pittsburgh', length: 2, color: 'green' },
  { id: 'buf-ny', from: 'buffalo', to: 'new_york', length: 3, color: 'blue' },
  { id: 'buf-bos', from: 'buffalo', to: 'boston', length: 4, color: 'yellow', curveOffset: -16 },
  { id: 'pit-phi', from: 'pittsburgh', to: 'philadelphia', length: 2, color: 'red' },
  { id: 'phi-ny', from: 'philadelphia', to: 'new_york', length: 2, color: 'white' },
  { id: 'phi-bkn', from: 'philadelphia', to: 'brooklyn', length: 2, color: 'green', curveOffset: 14 },
  { id: 'ny-bkn', from: 'new_york', to: 'brooklyn', length: 1, color: 'gray' },
  { id: 'ny-bos', from: 'new_york', to: 'boston', length: 2, color: 'orange', curveOffset: -10 },
  { id: 'bkn-bos', from: 'brooklyn', to: 'boston', length: 2, color: 'purple', curveOffset: 14 },
];

export const ROUTE_POINTS_BY_LENGTH: Record<number, number> = {
  1: 1,
  2: 2,
  3: 4,
  4: 7,
  5: 10,
};

export const PLAYER_COLORS: PlayerColorOption[] = [
  { id: 'crimson', name: 'Crimson', hex: '#ef4444', bgClass: 'bg-red-500', borderClass: 'border-red-400', textClass: 'text-red-400' },
  { id: 'cobalt', name: 'Cobalt', hex: '#3b82f6', bgClass: 'bg-blue-500', borderClass: 'border-blue-400', textClass: 'text-blue-400' },
  { id: 'emerald', name: 'Emerald', hex: '#10b981', bgClass: 'bg-emerald-500', borderClass: 'border-emerald-400', textClass: 'text-emerald-400' },
  { id: 'amber', name: 'Gold', hex: '#f59e0b', bgClass: 'bg-amber-500', borderClass: 'border-amber-400', textClass: 'text-amber-400' },
  { id: 'violet', name: 'Violet', hex: '#a855f7', bgClass: 'bg-purple-500', borderClass: 'border-purple-400', textClass: 'text-purple-400' },
];

export const TRAIN_CARD_STYLES: Record<
  TrainColor,
  { label: string; hex: string; bg: string; border: string; text: string }
> = {
  red: { label: 'Red', hex: '#ef4444', bg: 'bg-red-600', border: 'border-red-400', text: 'text-white' },
  blue: { label: 'Blue', hex: '#3b82f6', bg: 'bg-blue-600', border: 'border-blue-400', text: 'text-white' },
  green: { label: 'Green', hex: '#22c55e', bg: 'bg-emerald-600', border: 'border-emerald-400', text: 'text-white' },
  yellow: { label: 'Yellow', hex: '#eab308', bg: 'bg-amber-400', border: 'border-amber-200', text: 'text-slate-950' },
  orange: { label: 'Orange', hex: '#f97316', bg: 'bg-orange-500', border: 'border-orange-300', text: 'text-white' },
  purple: { label: 'Purple', hex: '#a855f7', bg: 'bg-purple-600', border: 'border-purple-400', text: 'text-white' },
  white: { label: 'White', hex: '#e2e8f0', bg: 'bg-slate-200', border: 'border-white', text: 'text-slate-950' },
  wild: { label: 'Wild', hex: '#f59e0b', bg: 'bg-gradient-to-br from-rose-500 via-amber-400 to-cyan-500', border: 'border-amber-200', text: 'text-slate-950' },
};

export const ROUTE_COLOR_HEX: Record<RouteColor, string> = {
  red: '#ef4444',
  blue: '#3b82f6',
  green: '#22c55e',
  yellow: '#eab308',
  orange: '#f97316',
  purple: '#a855f7',
  white: '#cbd5e1',
  gray: '#94a3b8',
};
