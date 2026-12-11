export type FilterMode = 'near_me' | 'along_route' | 'saved';

export type AppViewMode = 'discovery' | 'active_route' | 'voice_listening';

export interface RouteStepInfo {
  distanceText: string;
  instruction: string;
  maneuver: string;
}

export interface ParkingFacility {
  id: string;
  name: string;
  district: string;
  street: string;
  position: {lat: number; lng: number};
  rateDhPerHr: number;
  pinLabel: string;
  spotsOpen: number;
  statusText: string;
  alongRouteStatusText: string;
  distanceMeters: number;
  distanceLabel: string;
  durationMinutes: number;
  durationLabel: string;
  arrivalDuration: string;
  bayCode: string;
  bayLevel: string;
  plateNumber: string;
  covered: boolean;
  evCharger: boolean;
  alongRoute: boolean;
  detourMinutes: number;
  fallbackTurnByTurn: RouteStepInfo[];
}

export const VEHICLE_DEFAULT_ORIGIN = {
  lat: 33.5835,
  lng: -7.6342,
};

export const CORRIDOR_WAYPOINT = {
  lat: 33.5882,
  lng: -7.6348,
};

export const CASABLANCA_CENTER = {
  lat: 33.5872,
  lng: -7.6330,
};

export const PARKING_FACILITIES: ParkingFacility[] = [
  {
    id: 'twin-center',
    name: 'Twin Center Underground',
    district: 'Maarif',
    street: 'Bd Al Massira Al Khadra',
    position: {lat: 33.5867, lng: -7.6326},
    rateDhPerHr: 10,
    pinLabel: '10 DH/h',
    spotsOpen: 18,
    statusText: 'Automated gate • 18 spots open',
    alongRouteStatusText: 'Along route • +0 min detour • 18 spots open',
    distanceMeters: 250,
    distanceLabel: '250 m',
    durationMinutes: 2,
    durationLabel: '(2 min)',
    arrivalDuration: '2 min',
    bayCode: 'B-13',
    bayLevel: 'P2',
    plateNumber: '48212-A-6',
    covered: true,
    evCharger: true,
    alongRoute: true,
    detourMinutes: 0,
    fallbackTurnByTurn: [
      {
        distanceText: '120 m',
        instruction: 'Turn right onto Bd Al Massira Al Khadra',
        maneuver: 'TURN_RIGHT',
      },
      {
        distanceText: '130 m',
        instruction: 'Enter Twin Center Underground ramp on left',
        maneuver: 'TURN_LEFT',
      },
    ],
  },
  {
    id: 'racine-central',
    name: 'Racine Central Garage',
    district: 'Racine',
    street: "Bd d'Anfa",
    position: {lat: 33.5912, lng: -7.6368},
    rateDhPerHr: 12,
    pinLabel: '12 DH/h',
    spotsOpen: 11,
    statusText: 'Automated gate • 11 spots open',
    alongRouteStatusText: 'Along route • +1 min detour • 11 spots open',
    distanceMeters: 420,
    distanceLabel: '420 m',
    durationMinutes: 4,
    durationLabel: '(4 min)',
    arrivalDuration: '4 min',
    bayCode: 'A-04',
    bayLevel: 'P1',
    plateNumber: '48212-A-6',
    covered: true,
    evCharger: true,
    alongRoute: true,
    detourMinutes: 1,
    fallbackTurnByTurn: [
      {
        distanceText: '280 m',
        instruction: "Continue north on Bd Zerktouni toward Bd d'Anfa",
        maneuver: 'STRAIGHT',
      },
      {
        distanceText: '140 m',
        instruction: "Turn left onto Bd d'Anfa to Racine Central Garage",
        maneuver: 'TURN_LEFT',
      },
    ],
  },
  {
    id: 'maarif-zerktouni',
    name: 'Maarif Zerktouni Lot',
    district: 'Maarif',
    street: 'Bd Zerktouni',
    position: {lat: 33.5841, lng: -7.6289},
    rateDhPerHr: 15,
    pinLabel: '15 DH/h',
    spotsOpen: 6,
    statusText: 'Valet & gate • 6 spots open',
    alongRouteStatusText: 'Off corridor • +3 min detour • 6 spots open',
    distanceMeters: 610,
    distanceLabel: '610 m',
    durationMinutes: 5,
    durationLabel: '(5 min)',
    arrivalDuration: '5 min',
    bayCode: 'V-08',
    bayLevel: 'Ground',
    plateNumber: '48212-A-6',
    covered: false,
    evCharger: false,
    alongRoute: false,
    detourMinutes: 3,
    fallbackTurnByTurn: [
      {
        distanceText: '210 m',
        instruction: 'Head east on Bd Al Massira Al Khadra',
        maneuver: 'TURN_RIGHT',
      },
      {
        distanceText: '400 m',
        instruction: 'Turn right onto Rue Jura toward Maarif Zerktouni Lot',
        maneuver: 'TURN_RIGHT',
      },
    ],
  },
  {
    id: 'gauthier-covered',
    name: 'Gauthier Covered Park',
    district: 'Gauthier',
    street: 'Rue Jean Jaurès',
    position: {lat: 33.5896, lng: -7.6262},
    rateDhPerHr: 9,
    pinLabel: '9 DH/h',
    spotsOpen: 24,
    statusText: 'Covered gate • 24 spots open',
    alongRouteStatusText: 'Along route • +2 min detour • 24 spots open',
    distanceMeters: 740,
    distanceLabel: '740 m',
    durationMinutes: 6,
    durationLabel: '(6 min)',
    arrivalDuration: '6 min',
    bayCode: 'C-21',
    bayLevel: 'P1',
    plateNumber: '48212-A-6',
    covered: true,
    evCharger: false,
    alongRoute: true,
    detourMinutes: 2,
    fallbackTurnByTurn: [
      {
        distanceText: '360 m',
        instruction: 'Head northeast on Bd Zerktouni toward Gauthier',
        maneuver: 'STRAIGHT',
      },
      {
        distanceText: '380 m',
        instruction: 'Turn right onto Rue Jean Jaurès to Gauthier Covered Park',
        maneuver: 'TURN_RIGHT',
      },
    ],
  },
  {
    id: 'anfa-ev-hub',
    name: 'Anfa Boulevard EV Hub',
    district: 'Anfa',
    street: "Bd d'Anfa",
    position: {lat: 33.5924, lng: -7.6324},
    rateDhPerHr: 11,
    pinLabel: '11 DH/h',
    spotsOpen: 9,
    statusText: 'Fast EV & gate • 9 spots open',
    alongRouteStatusText: 'Along route • +1 min detour • 9 spots open',
    distanceMeters: 680,
    distanceLabel: '680 m',
    durationMinutes: 5,
    durationLabel: '(5 min)',
    arrivalDuration: '5 min',
    bayCode: 'E-02',
    bayLevel: 'P1',
    plateNumber: '48212-A-6',
    covered: true,
    evCharger: true,
    alongRoute: true,
    detourMinutes: 1,
    fallbackTurnByTurn: [
      {
        distanceText: '450 m',
        instruction: "Continue north on Bd Zerktouni to Bd d'Anfa",
        maneuver: 'STRAIGHT',
      },
      {
        distanceText: '230 m',
        instruction: "Turn right onto Bd d'Anfa to Anfa Boulevard EV Hub",
        maneuver: 'TURN_RIGHT',
      },
    ],
  },
];

export const DEFAULT_SAVED_IDS = ['twin-center', 'racine-central'];

export function formatDistanceMeters(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`;
  }
  return `${Math.round(meters)} m`;
}

export function formatDurationMinutes(durationMillis: number): {
  short: string;
  paren: string;
} {
  const mins = Math.max(1, Math.round(durationMillis / 60000));
  return {
    short: `${mins} min`,
    paren: `(${mins} min)`,
  };
}

export function maneuverToMaterialIcon(maneuver?: string | null): string {
  if (!maneuver) return 'navigation';
  const m = maneuver.toUpperCase();
  if (m.includes('UTURN')) return 'u_turn_left';
  if (m.includes('ROUNDABOUT')) return 'roundabout_right';
  if (m.includes('SLIGHT_RIGHT')) return 'turn_slight_right';
  if (m.includes('SLIGHT_LEFT')) return 'turn_slight_left';
  if (m.includes('SHARP_RIGHT')) return 'turn_sharp_right';
  if (m.includes('SHARP_LEFT')) return 'turn_sharp_left';
  if (m.includes('RIGHT')) return 'turn_right';
  if (m.includes('LEFT')) return 'turn_left';
  if (m.includes('STRAIGHT')) return 'straight';
  return 'navigation';
}

export interface VoiceMatchResult {
  matchedFacilities: ParkingFacility[];
  selectedFacility: ParkingFacility;
  filterLabel: string;
}

export function matchVoiceQuery(
  rawQuery: string,
  facilities: ParkingFacility[]
): VoiceMatchResult {
  const q = rawQuery.trim().toLowerCase();

  if (q.includes('under 12') || q.includes('cheap') || q.includes('10 dh') || q.includes('budget')) {
    const matches = facilities.filter((f) => f.rateDhPerHr <= 12);
    return {
      matchedFacilities: matches,
      selectedFacility: matches[0] ?? facilities[0],
      filterLabel: 'Voice: Under 12 DH/h',
    };
  }

  if (q.includes('ev') || q.includes('charg') || q.includes('electric')) {
    const matches = facilities.filter((f) => f.evCharger);
    return {
      matchedFacilities: matches,
      selectedFacility: matches.find((f) => f.id === 'anfa-ev-hub') ?? matches[0] ?? facilities[0],
      filterLabel: 'Voice: EV charger',
    };
  }

  if (q.includes('cover') || q.includes('underground') || q.includes('garage')) {
    const matches = facilities.filter((f) => f.covered);
    return {
      matchedFacilities: matches,
      selectedFacility: matches[0] ?? facilities[0],
      filterLabel: 'Voice: Covered garage',
    };
  }

  if (q.includes('racine') || q.includes('anfa')) {
    const target =
      facilities.find((f) => f.id === 'racine-central') ??
      facilities.find((f) => f.district.toLowerCase().includes('racine')) ??
      facilities[0];
    return {
      matchedFacilities: facilities,
      selectedFacility: target,
      filterLabel: `Voice: ${rawQuery.trim()}`,
    };
  }

  if (q.includes('maarif') || q.includes('zerktouni')) {
    const target =
      facilities.find((f) => f.id === 'maarif-zerktouni') ?? facilities[0];
    return {
      matchedFacilities: facilities,
      selectedFacility: target,
      filterLabel: `Voice: ${rawQuery.trim()}`,
    };
  }

  if (q.includes('gauthier')) {
    const target =
      facilities.find((f) => f.id === 'gauthier-covered') ?? facilities[0];
    return {
      matchedFacilities: facilities,
      selectedFacility: target,
      filterLabel: `Voice: ${rawQuery.trim()}`,
    };
  }

  // Default: Twin Center / nearest match
  const twin =
    facilities.find((f) =>
      f.name.toLowerCase().includes(q) ||
      f.street.toLowerCase().includes(q) ||
      f.district.toLowerCase().includes(q)
    ) ?? facilities[0];

  return {
    matchedFacilities: facilities,
    selectedFacility: twin,
    filterLabel: rawQuery.trim() ? `Voice: ${rawQuery.trim()}` : 'Voice: Twin Center',
  };
}
