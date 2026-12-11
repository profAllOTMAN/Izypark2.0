/// <reference types="google.maps" />
import {
  useEffect,
  useRef,
  useCallback,
  useState,
  type ReactNode,
} from 'react';
import {createPortal} from 'react-dom';
import {
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  CASABLANCA_CENTER,
  CORRIDOR_WAYPOINT,
  type AppViewMode,
  type FilterMode,
  type ParkingFacility,
  type RouteStepInfo,
} from '../data/parkingFacilities';

export interface ComputedRouteData {
  distanceMeters: number;
  durationMillis: number;
  steps: RouteStepInfo[];
}

/**
 * Mint Obsidian Clean Map Style:
 * Hides all distracting POIs, transit stations, road shields, land parcels,
 * and minor street labels so available parking stands out clearly.
 */
const MINT_OBSIDIAN_CLEAN_STYLES: google.maps.MapTypeStyle[] = [
  {
    elementType: 'geometry',
    stylers: [{color: '#0B0F0D'}],
  },
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry',
    stylers: [{color: '#111714'}],
  },
  {
    featureType: 'landscape.natural',
    elementType: 'geometry',
    stylers: [{color: '#0D120F'}],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{color: '#070A09'}],
  },
  {
    featureType: 'water',
    elementType: 'labels',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'landscape',
    elementType: 'labels',
    stylers: [{visibility: 'off'}],
  },
  // Hide all non-parking POIs (shops, restaurants, hotels, parks, medical, etc.)
  {
    featureType: 'poi',
    stylers: [{visibility: 'off'}],
  },
  // Hide all transit stops, stations, and lines
  {
    featureType: 'transit',
    stylers: [{visibility: 'off'}],
  },
  // Hide administrative parcel & neighborhood clutter
  {
    featureType: 'administrative',
    elementType: 'geometry',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'administrative.land_parcel',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'administrative.neighborhood',
    elementType: 'labels',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'administrative.locality',
    elementType: 'labels',
    stylers: [{visibility: 'off'}],
  },
  // Clean road network matching Mint Obsidian tones
  {
    featureType: 'road',
    elementType: 'labels.icon',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'road.local',
    elementType: 'geometry',
    stylers: [{color: '#1F2B25'}],
  },
  {
    featureType: 'road.local',
    elementType: 'labels',
    stylers: [{visibility: 'off'}],
  },
  {
    featureType: 'road.arterial',
    elementType: 'geometry',
    stylers: [{color: '#283A31'}],
  },
  {
    featureType: 'road.arterial',
    elementType: 'labels.text.fill',
    stylers: [{color: '#849B8F'}],
  },
  {
    featureType: 'road.arterial',
    elementType: 'labels.text.stroke',
    stylers: [{color: '#0B0F0D'}, {weight: 3}],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{color: '#30473C'}],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.fill',
    stylers: [{color: '#9CB3A7'}],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.stroke',
    stylers: [{color: '#0B0F0D'}, {weight: 3}],
  },
];

/**
 * Standard Dark Mint Obsidian Style (when user toggles base map context back on)
 */
const MINT_OBSIDIAN_FULL_STYLES: google.maps.MapTypeStyle[] = [
  {
    elementType: 'geometry',
    stylers: [{color: '#0B0F0D'}],
  },
  {
    elementType: 'labels.text.fill',
    stylers: [{color: '#64748B'}],
  },
  {
    elementType: 'labels.text.stroke',
    stylers: [{color: '#0B0F0D'}, {weight: 3}],
  },
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry',
    stylers: [{color: '#111714'}],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{color: '#070A09'}],
  },
  {
    featureType: 'road.local',
    elementType: 'geometry',
    stylers: [{color: '#1F2B25'}],
  },
  {
    featureType: 'road.arterial',
    elementType: 'geometry',
    stylers: [{color: '#283A31'}],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{color: '#30473C'}],
  },
  {
    featureType: 'poi',
    elementType: 'labels.icon',
    stylers: [{saturation: -80}, {lightness: -30}],
  },
];

interface MapOverlayMarkerProps {
  position: {lat: number; lng: number};
  zIndex?: number;
  children: ReactNode;
}

/**
 * Custom DOM OverlayView marker bound to Google Maps projection.
 * Works cleanly with local JSON styles (no mapId required) and avoids deprecated google.maps.Marker.
 */
function MapOverlayMarker({
  position,
  zIndex = 10,
  children,
}: MapOverlayMarkerProps) {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const coreLib = useMapsLibrary('core');

  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const overlayRef = useRef<google.maps.OverlayView | null>(null);
  const positionRef = useRef(position);
  const zIndexRef = useRef(zIndex);

  useEffect(() => {
    positionRef.current = position;
    overlayRef.current?.draw();
  }, [position.lat, position.lng]);

  useEffect(() => {
    zIndexRef.current = zIndex;
    if (container) {
      container.style.zIndex = String(zIndex);
    }
  }, [zIndex, container]);

  useEffect(() => {
    if (!map || !mapsLib || !coreLib) return;

    const div = document.createElement('div');
    div.style.position = 'absolute';
    div.style.top = '0';
    div.style.left = '0';
    div.style.zIndex = String(zIndexRef.current);
    div.style.willChange = 'transform';

    mapsLib.OverlayView.preventMapHitsAndGesturesFrom(div);

    const LatLngCtor = coreLib.LatLng;

    class ReactPinOverlay extends mapsLib.OverlayView {
      onAdd() {
        const panes = this.getPanes();
        panes?.overlayMouseTarget.appendChild(div);
      }

      draw() {
        const projection = this.getProjection();
        if (!projection) return;
        const point = projection.fromLatLngToDivPixel(
          new LatLngCtor(positionRef.current.lat, positionRef.current.lng)
        );
        if (!point) return;
        div.style.transform = `translate3d(${Math.round(point.x)}px, ${Math.round(
          point.y
        )}px, 0) translate(-50%, -50%)`;
      }

      onRemove() {
        if (div.parentNode) {
          div.parentNode.removeChild(div);
        }
      }
    }

    const overlay = new ReactPinOverlay();
    overlay.setMap(map);
    overlayRef.current = overlay;
    setContainer(div);

    return () => {
      overlay.setMap(null);
      overlayRef.current = null;
      setContainer(null);
    };
  }, [map, mapsLib, coreLib]);

  if (!container) return null;
  return createPortal(children, container);
}

interface RouteOverlayProps {
  origin: {lat: number; lng: number};
  destination: {lat: number; lng: number};
  viaCorridor: boolean;
  isActiveRoute: boolean;
  fallbackSteps: RouteStepInfo[];
  onRouteComputed?: (data: ComputedRouteData) => void;
}

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

function RouteOverlay({
  origin,
  destination,
  viaCorridor,
  isActiveRoute,
  fallbackSteps,
  onRouteComputed,
}: RouteOverlayProps) {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ComputeRoutesPromise;
  } | null>(null);
  const onRouteComputedRef = useRef(onRouteComputed);
  const fallbackStepsRef = useRef(fallbackSteps);
  const isActiveRouteRef = useRef(isActiveRoute);

  useEffect(() => {
    onRouteComputedRef.current = onRouteComputed;
    fallbackStepsRef.current = fallbackSteps;
    isActiveRouteRef.current = isActiveRoute;
  });

  const originLat = origin.lat;
  const originLng = origin.lng;
  const destLat = destination.lat;
  const destLng = destination.lng;
  const corridorKey = viaCorridor
    ? `${CORRIDOR_WAYPOINT.lat},${CORRIDOR_WAYPOINT.lng}`
    : '';
  const styleKey = isActiveRoute ? 'solid' : 'dashed';

  const applyPolylineStyle = useCallback(
    (polyline: google.maps.Polyline, activeSolid: boolean) => {
      if (activeSolid) {
        polyline.setOptions({
          strokeColor: '#74E39A',
          strokeOpacity: 1,
          strokeWeight: 5,
          icons: null,
          zIndex: 40,
        });
      } else {
        polyline.setOptions({
          strokeColor: '#74E39A',
          strokeOpacity: 0,
          strokeWeight: 3,
          icons: [
            {
              icon: {
                path: 'M 0,-1 0,1',
                strokeOpacity: 0.95,
                strokeColor: '#74E39A',
                scale: 3,
              },
              offset: '0',
              repeat: '12px',
            },
          ],
          zIndex: 30,
        });
      }
    },
    []
  );

  useEffect(() => {
    polylinesRef.current.forEach((p) => applyPolylineStyle(p, isActiveRoute));
  }, [isActiveRoute, applyPolylineStyle]);

  useEffect(() => {
    if (!routesLib || !map) {
      return;
    }

    const requestKey = `${originLat},${originLng}->${corridorKey}->${destLat},${destLng}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) {
          p.setMap(map);
        }
        applyPolylineStyle(p, isActiveRouteRef.current);
      });
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: {lat: originLat, lng: originLng},
        destination: {lat: destLat, lng: destLng},
        ...(viaCorridor
          ? {
              intermediates: [
                {
                  location: {
                    lat: CORRIDOR_WAYPOINT.lat,
                    lng: CORRIDOR_WAYPOINT.lng,
                  },
                  via: true,
                },
              ],
            }
          : {}),
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = {key: requestKey, promise: activePromise};
    }

    activePromise
      .then(({routes}) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        if (!routes || routes.length === 0) {
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          applyPolylineStyle(polyline, isActiveRouteRef.current);
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport && isActiveRouteRef.current) {
          map.fitBounds(primaryRoute.viewport, {
            top: 120,
            bottom: 280,
            left: 36,
            right: 36,
          });
        }

        const legSteps = primaryRoute.legs?.[0]?.steps ?? [];
        const parsedSteps: RouteStepInfo[] = legSteps
          .filter((s) => Boolean(s.instructions))
          .map((s) => ({
            distanceText:
              s.localizedValues?.distance ??
              `${Math.max(10, Math.round(s.distanceMeters))} m`,
            instruction: s.instructions ?? '',
            maneuver: s.maneuver ?? 'NAVIGATION',
          }));

        onRouteComputedRef.current?.({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          steps:
            parsedSteps.length > 0 ? parsedSteps : fallbackStepsRef.current,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        const errStr = String(err);
        if (
          errStr.includes('RESOURCE_EXHAUSTED') ||
          errStr.includes('OVER_QUERY_LIMIT') ||
          errStr.includes('429')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }

        const fallbackPath: google.maps.LatLngLiteral[] = viaCorridor
          ? [
              {lat: originLat, lng: originLng},
              CORRIDOR_WAYPOINT,
              {lat: destLat, lng: destLng},
            ]
          : [
              {lat: originLat, lng: originLng},
              {lat: destLat, lng: originLng},
              {lat: destLat, lng: destLng},
            ];

        if (mapsLib) {
          const fallbackPolyline = new mapsLib.Polyline({
            path: fallbackPath,
            geodesic: true,
          });
          applyPolylineStyle(fallbackPolyline, isActiveRouteRef.current);
          fallbackPolyline.setMap(map);
          polylinesRef.current = [fallbackPolyline];
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    mapsLib,
    routesLib,
    map,
    originLat,
    originLng,
    destLat,
    destLng,
    corridorKey,
    viaCorridor,
    styleKey,
    applyPolylineStyle,
  ]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

function MapCameraController({
  focusPosition,
  recenterSignal,
}: {
  focusPosition: {lat: number; lng: number};
  recenterSignal: number;
}) {
  const map = useMap();
  const focusLat = focusPosition.lat;
  const focusLng = focusPosition.lng;

  useEffect(() => {
    if (!map) return;
    map.panTo({lat: focusLat, lng: focusLng});
  }, [map, focusLat, focusLng, recenterSignal]);

  return null;
}

interface CasablancaMapProps {
  facilities: ParkingFacility[];
  selectedFacility: ParkingFacility;
  vehicleOrigin: {lat: number; lng: number};
  viewMode: AppViewMode;
  filterMode: FilterMode;
  cleanMapMode: boolean;
  recenterSignal: number;
  onSelectFacility: (facility: ParkingFacility) => void;
  onRouteComputed: (facilityId: string, data: ComputedRouteData) => void;
}

const Z_INDEX_SELECTED = 1000;

export function CasablancaMap({
  facilities,
  selectedFacility,
  vehicleOrigin,
  viewMode,
  filterMode,
  cleanMapMode,
  recenterSignal,
  onSelectFacility,
  onRouteComputed,
}: CasablancaMapProps) {
  const sortedFacilities = [...facilities].sort(
    (a, b) => b.position.lat - a.position.lat
  );

  const handleRouteResult = useCallback(
    (data: ComputedRouteData) => {
      onRouteComputed(selectedFacility.id, data);
    },
    [onRouteComputed, selectedFacility.id]
  );

  const isDimmed = viewMode === 'voice_listening';
  const isActiveRoute = viewMode === 'active_route';

  return (
    <div
      className={`izypark-map-canvas absolute inset-0 w-full h-full z-0 transition-opacity duration-200 ${
        isDimmed ? 'opacity-45' : 'opacity-100'
      }`}
    >
      <GoogleMap
        defaultCenter={CASABLANCA_CENTER}
        defaultZoom={15}
        backgroundColor="#0B0F0D"
        styles={
          cleanMapMode ? MINT_OBSIDIAN_CLEAN_STYLES : MINT_OBSIDIAN_FULL_STYLES
        }
        gestureHandling="greedy"
        disableDefaultUI={true}
        clickableIcons={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{width: '100%', height: '100%'}}
      >
        <MapCameraController
          focusPosition={
            isActiveRoute ? selectedFacility.position : CASABLANCA_CENTER
          }
          recenterSignal={recenterSignal}
        />

        <RouteOverlay
          origin={vehicleOrigin}
          destination={selectedFacility.position}
          viaCorridor={filterMode === 'along_route' && !isActiveRoute}
          isActiveRoute={isActiveRoute}
          fallbackSteps={selectedFacility.fallbackTurnByTurn}
          onRouteComputed={handleRouteResult}
        />

        {/* Connected Vehicle Marker */}
        <MapOverlayMarker position={vehicleOrigin} zIndex={900}>
          <div
            className="relative flex items-center justify-center w-8 h-8 pointer-events-none"
            title="Connected Vehicle Position"
          >
            <span className="absolute inset-0 rounded-full bg-accent/25" />
            <span className="w-3.5 h-3.5 rounded-full bg-accent border-2 border-surface shadow-sm" />
          </div>
        </MapOverlayMarker>

        {/* Available Parking Price & Spot Pins (or Destination Pin in Active Route) */}
        {isActiveRoute ? (
          <MapOverlayMarker
            position={selectedFacility.position}
            zIndex={Z_INDEX_SELECTED}
          >
            <div className="flex flex-col items-center gap-1 pointer-events-none">
              <div className="px-3 py-1 rounded-full bg-surface-container border border-on-surface/15 text-on-surface text-[12px] font-semibold shadow-lg whitespace-nowrap">
                {selectedFacility.bayCode} · {selectedFacility.bayLevel}
              </div>
              <div className="w-4 h-4 rounded-full bg-primary border-[3px] border-surface shadow-md" />
            </div>
          </MapOverlayMarker>
        ) : (
          sortedFacilities.map((facility, idx) => {
            const isSelected = facility.id === selectedFacility.id;
            return (
              <MapOverlayMarker
                key={facility.id}
                position={facility.position}
                zIndex={isSelected ? Z_INDEX_SELECTED : idx + 10}
              >
                <button
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${facility.name}, ${facility.pinLabel}, ${facility.spotsOpen} spots available`}
                  onClick={() => onSelectFacility(facility)}
                  className={`min-h-[36px] px-3 py-1 rounded-full font-pin text-[13px] leading-4 font-bold tabular-nums inline-flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer shadow-lg whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                    isSelected
                      ? 'bg-accent text-on-accent focus-visible:outline-accent scale-105'
                      : 'bg-surface-container border border-accent/30 text-on-surface hover:bg-surface-container-high hover:border-accent/60 focus-visible:outline-primary'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      isSelected ? 'bg-on-accent' : 'bg-status-open'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{facility.pinLabel}</span>
                  <span
                    className={`text-[12px] font-medium ${
                      isSelected ? 'text-on-accent/90' : 'text-accent'
                    }`}
                  >
                    {facility.spotsOpen} open
                  </span>
                </button>
              </MapOverlayMarker>
            );
          })
        )}
      </GoogleMap>
    </div>
  );
}
