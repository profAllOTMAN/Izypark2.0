import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  APIProvider,
  APILoadingStatus,
  useApiLoadingStatus,
} from '@vis.gl/react-google-maps';
import {
  DEFAULT_SAVED_IDS,
  matchVoiceQuery,
  PARKING_FACILITIES,
  VEHICLE_DEFAULT_ORIGIN,
  type AppViewMode,
  type FilterMode,
  type ParkingFacility,
} from './data/parkingFacilities';
import {CasablancaMap, type ComputedRouteData} from './components/CasablancaMap';
import {TopControls} from './components/TopControls';
import {DiscoverySheet} from './components/DiscoverySheet';
import {ActiveRouteView} from './components/ActiveRouteView';
import {VoiceSearchSheet} from './components/VoiceSearchSheet';

const GOOGLE_MAPS_API_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

const MAPS_LIBRARIES = ['routes'];

const SAVED_STORAGE_KEY = 'izypark_saved_facilities_v1';

function loadSavedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return DEFAULT_SAVED_IDS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : DEFAULT_SAVED_IDS;
  } catch {
    return DEFAULT_SAVED_IDS;
  }
}

function IzyparkWorkspace() {
  const apiStatus = useApiLoadingStatus();

  const [viewMode, setViewMode] = useState<AppViewMode>('discovery');
  const [filterMode, setFilterMode] = useState<FilterMode>('near_me');
  const [selectedId, setSelectedId] = useState<string>('twin-center');
  const [savedIds, setSavedIds] = useState<string[]>(loadSavedIds);
  const [voiceMatches, setVoiceMatches] = useState<string[] | null>(null);
  const [voiceFilterLabel, setVoiceFilterLabel] = useState<string | null>(null);
  const [vehicleOrigin, setVehicleOrigin] = useState(VEHICLE_DEFAULT_ORIGIN);
  const [usingLiveGps, setUsingLiveGps] = useState(false);
  const [cleanMapMode, setCleanMapMode] = useState(true);
  const [recenterSignal, setRecenterSignal] = useState(0);
  const [routeMetricsById, setRouteMetricsById] = useState<
    Record<string, ComputedRouteData>
  >({});

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage write errors in restricted environments
    }
  }, [savedIds]);

  const visibleFacilities = useMemo(() => {
    let list = PARKING_FACILITIES;

    if (voiceMatches) {
      list = list.filter((f) => voiceMatches.includes(f.id));
    } else if (filterMode === 'along_route') {
      list = list.filter((f) => f.alongRoute);
    } else if (filterMode === 'saved') {
      list = list.filter((f) => savedIds.includes(f.id));
    }

    return list;
  }, [filterMode, savedIds, voiceMatches]);

  const selectedFacility: ParkingFacility = useMemo(() => {
    return (
      visibleFacilities.find((f) => f.id === selectedId) ??
      visibleFacilities[0] ??
      PARKING_FACILITIES[0]
    );
  }, [visibleFacilities, selectedId]);

  const handleChangeFilter = useCallback((mode: FilterMode) => {
    setVoiceMatches(null);
    setVoiceFilterLabel(null);
    setFilterMode(mode);

    if (mode === 'along_route') {
      setSelectedId('racine-central');
    } else if (mode === 'near_me') {
      setSelectedId('twin-center');
    } else if (mode === 'saved') {
      setSavedIds((currentSaved) => {
        if (currentSaved.length > 0) {
          setSelectedId(currentSaved[0]);
        }
        return currentSaved;
      });
    }
  }, []);

  const handleSelectFacility = useCallback((facility: ParkingFacility) => {
    setSelectedId(facility.id);
  }, []);

  const handleToggleSave = useCallback((facilityId: string) => {
    setSavedIds((prev) =>
      prev.includes(facilityId)
        ? prev.filter((id) => id !== facilityId)
        : [...prev, facilityId]
    );
  }, []);

  const handleRouteComputed = useCallback(
    (facilityId: string, data: ComputedRouteData) => {
      setRouteMetricsById((prev) => ({
        ...prev,
        [facilityId]: data,
      }));
    },
    []
  );

  const handleApplyVoiceQuery = useCallback((query: string) => {
    const result = matchVoiceQuery(query, PARKING_FACILITIES);
    setVoiceMatches(result.matchedFacilities.map((f) => f.id));
    setVoiceFilterLabel(result.filterLabel);
    setSelectedId(result.selectedFacility.id);
    setFilterMode('near_me');
    setViewMode('discovery');
  }, []);

  const handleClearVoiceFilter = useCallback(() => {
    setVoiceMatches(null);
    setVoiceFilterLabel(null);
  }, []);

  const handleRecenter = useCallback(() => {
    setRecenterSignal((s) => s + 1);
  }, []);

  const handleToggleGps = useCallback(() => {
    if (usingLiveGps) {
      setUsingLiveGps(false);
      setVehicleOrigin(VEHICLE_DEFAULT_ORIGIN);
      setRecenterSignal((s) => s + 1);
      return;
    }

    if (!navigator.geolocation) {
      setRecenterSignal((s) => s + 1);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const {latitude, longitude} = pos.coords;
        const inCasablanca =
          latitude > 33.45 &&
          latitude < 33.68 &&
          longitude > -7.8 &&
          longitude < -7.45;
        if (inCasablanca) {
          setVehicleOrigin({lat: latitude, lng: longitude});
          setUsingLiveGps(true);
        } else {
          setVehicleOrigin(VEHICLE_DEFAULT_ORIGIN);
          setUsingLiveGps(false);
        }
        setRecenterSignal((s) => s + 1);
      },
      () => {
        setUsingLiveGps(false);
        setRecenterSignal((s) => s + 1);
      },
      {enableHighAccuracy: true, timeout: 6000}
    );
  }, [usingLiveGps]);

  const showMapsErrorFallback =
    !GOOGLE_MAPS_API_KEY ||
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <main className="relative flex-1 min-h-0 w-full bg-surface overflow-hidden flex flex-col lg:flex-row">
      {/* Left Cockpit Console Sidebar (desktop/cockpit) / Floating Overlay (mobile-first) */}
      <aside
        aria-label="Parking cockpit console"
        className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-4 pt-5 pb-5 lg:static lg:pointer-events-auto lg:w-[416px] lg:shrink-0 lg:h-full lg:bg-surface lg:border-r lg:border-on-surface/10 lg:p-5 lg:gap-4"
      >
        {viewMode === 'voice_listening' && (
          <div className="pointer-events-auto flex flex-col justify-between h-full">
            <VoiceSearchSheet
              onApplyQuery={handleApplyVoiceQuery}
              onCancel={() => setViewMode('discovery')}
            />
          </div>
        )}

        {viewMode === 'active_route' && (
          <ActiveRouteView
            facility={selectedFacility}
            routeMetrics={routeMetricsById[selectedFacility.id]}
            onEndRoute={() => setViewMode('discovery')}
          />
        )}

        {viewMode === 'discovery' && (
          <div className="flex flex-col justify-between h-full gap-4 lg:min-h-0">
            <div className="pointer-events-auto shrink-0">
              <TopControls
                filterMode={filterMode}
                voiceFilterLabel={voiceFilterLabel}
                savedCount={savedIds.length}
                onChangeFilter={handleChangeFilter}
                onOpenVoiceSearch={() => setViewMode('voice_listening')}
                onClearVoiceFilter={handleClearVoiceFilter}
              />
            </div>

            <div className="pointer-events-auto flex flex-col lg:flex-1 lg:min-h-0">
              {visibleFacilities.length === 0 ? (
                <section
                  aria-label="No saved parking facilities"
                  className="rounded-[22px] bg-surface-container border border-on-surface/10 p-5 flex flex-col gap-3 text-center shadow-2xl lg:mt-auto"
                >
                  <p className="text-[16px] font-semibold text-on-surface">
                    No saved parking facilities yet
                  </p>
                  <p className="text-[14px] text-on-surface-variant">
                    Bookmark any garage in Casablanca to access it quickly from
                    your cockpit.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleChangeFilter('near_me')}
                    className="w-full min-h-[48px] rounded-full bg-primary text-on-primary text-[15px] font-semibold cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    Browse Near Me
                  </button>
                </section>
              ) : (
                <DiscoverySheet
                  facilities={visibleFacilities}
                  selectedFacility={selectedFacility}
                  filterMode={filterMode}
                  isSaved={savedIds.includes(selectedFacility.id)}
                  routeMetrics={routeMetricsById[selectedFacility.id]}
                  routeMetricsById={routeMetricsById}
                  onSelectFacility={handleSelectFacility}
                  onToggleSave={handleToggleSave}
                  onStartRoute={() => setViewMode('active_route')}
                />
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Right Interactive Casablanca Map Canvas (Full-bleed on mobile, right pane on cockpit) */}
      <div className="relative flex-1 min-w-0 min-h-0 w-full lg:w-auto h-full">
        {!showMapsErrorFallback ? (
          <CasablancaMap
            facilities={visibleFacilities}
            selectedFacility={selectedFacility}
            vehicleOrigin={vehicleOrigin}
            viewMode={viewMode}
            filterMode={filterMode}
            cleanMapMode={cleanMapMode}
            recenterSignal={recenterSignal}
            onSelectFacility={handleSelectFacility}
            onRouteComputed={handleRouteComputed}
          />
        ) : (
          <div className="absolute inset-0 z-0 bg-surface flex items-center justify-center p-6 text-center">
            <div className="max-w-sm rounded-[24px] bg-surface-container border border-on-surface/10 p-6 flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-[32px] text-accent">
                map
              </span>
              <h2 className="text-[18px] font-semibold text-on-surface">
                Map Unavailable
              </h2>
              <p className="text-[14px] text-on-surface-variant">
                Unable to load Google Maps Platform tiles. Check your API key or
                network connection, then reload.
              </p>
            </div>
          </div>
        )}

        {/* Map Utility Controls (Clean Map Toggle, GPS, Recenter) */}
        {viewMode !== 'voice_listening' && (
          <div className="flex absolute right-4 top-[136px] lg:top-auto lg:bottom-6 lg:right-6 z-20 flex-col gap-2">
            <button
              type="button"
              onClick={() => setCleanMapMode((prev) => !prev)}
              aria-pressed={cleanMapMode}
              aria-label={
                cleanMapMode
                  ? 'Parking-only clean map active. Click to show street POIs'
                  : 'Showing full map. Click to hide unnecessary map elements'
              }
              title={
                cleanMapMode
                  ? 'Clean map: unnecessary POIs hidden'
                  : 'Full map: showing all POIs'
              }
              className={`w-[44px] h-[44px] rounded-full border inline-flex items-center justify-center transition-colors duration-150 shadow-lg cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                cleanMapMode
                  ? 'bg-accent text-on-accent border-accent'
                  : 'bg-surface-container border-on-surface/10 text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {cleanMapMode ? 'tune' : 'layers'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleToggleGps}
              aria-label={
                usingLiveGps
                  ? 'Using live GPS position'
                  : 'Locate connected vehicle'
              }
              title={
                usingLiveGps
                  ? 'Live GPS active (click to reset to Twin Center vehicle)'
                  : 'Use live GPS if in Casablanca'
              }
              className={`w-[44px] h-[44px] rounded-full border inline-flex items-center justify-center transition-colors duration-150 shadow-lg cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                usingLiveGps
                  ? 'bg-accent text-on-accent border-accent'
                  : 'bg-surface-container border-on-surface/10 text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                my_location
              </span>
            </button>
            <button
              type="button"
              onClick={handleRecenter}
              aria-label="Recenter map"
              title="Recenter map"
              className="w-[44px] h-[44px] rounded-full bg-surface-container border border-on-surface/10 text-on-surface inline-flex items-center justify-center transition-colors duration-150 hover:bg-surface-container-high shadow-lg cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                center_focus_strong
              </span>
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  return (
    <div className="h-[100dvh] w-full bg-surface text-on-surface flex flex-col overflow-hidden">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm shrink-0">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <APIProvider
        apiKey={GOOGLE_MAPS_API_KEY}
        language="en"
        region="MA"
        libraries={MAPS_LIBRARIES}
      >
        <IzyparkWorkspace />
      </APIProvider>
    </div>
  );
}
