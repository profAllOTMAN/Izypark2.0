import {
  formatDistanceMeters,
  formatDurationMinutes,
  type FilterMode,
  type ParkingFacility,
} from '../data/parkingFacilities';
import {type ComputedRouteData} from './CasablancaMap';

interface DiscoverySheetProps {
  facilities: ParkingFacility[];
  selectedFacility: ParkingFacility;
  filterMode: FilterMode;
  isSaved: boolean;
  routeMetrics?: ComputedRouteData;
  routeMetricsById: Record<string, ComputedRouteData>;
  onSelectFacility: (facility: ParkingFacility) => void;
  onToggleSave: (facilityId: string) => void;
  onStartRoute: () => void;
}

export function DiscoverySheet({
  facilities,
  selectedFacility,
  filterMode,
  isSaved,
  routeMetrics,
  routeMetricsById,
  onSelectFacility,
  onToggleSave,
  onStartRoute,
}: DiscoverySheetProps) {
  const distanceText =
    routeMetrics && routeMetrics.distanceMeters > 0
      ? formatDistanceMeters(routeMetrics.distanceMeters)
      : selectedFacility.distanceLabel;

  const durationText =
    routeMetrics && routeMetrics.durationMillis > 0
      ? formatDurationMinutes(routeMetrics.durationMillis).paren
      : selectedFacility.durationLabel;

  const statusLine =
    filterMode === 'along_route'
      ? selectedFacility.alongRouteStatusText
      : selectedFacility.statusText;

  const listHeading =
    filterMode === 'along_route'
      ? 'Along Your Route'
      : filterMode === 'saved'
      ? 'Saved Parking'
      : 'Parking Near You';

  return (
    <div className="flex flex-col gap-3 lg:flex-1 lg:min-h-0 lg:justify-between lg:gap-4">
      {/* Scrolling Parking List (Cockpit left sidebar + compact mobile switcher) */}
      {facilities.length > 0 && (
        <section
          aria-label="Available parking list"
          className="flex flex-col gap-2 lg:flex-1 lg:min-h-0"
        >
          <div className="hidden lg:flex items-center justify-between px-0.5">
            <span className="text-[11px] leading-4 tracking-[0.08em] uppercase font-bold text-accent">
              {listHeading}
            </span>
            <span className="text-[11px] leading-4 tracking-[0.06em] uppercase font-medium text-on-surface-variant tabular-nums">
              {facilities.length} {facilities.length === 1 ? 'option' : 'options'}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar lg:flex-col lg:items-stretch lg:overflow-x-visible lg:overflow-y-auto lg:flex-1 lg:min-h-0 lg:pr-0.5">
            {facilities.map((facility) => {
              const active = facility.id === selectedFacility.id;
              const itemMetrics = routeMetricsById[facility.id];
              const itemDist =
                itemMetrics && itemMetrics.distanceMeters > 0
                  ? formatDistanceMeters(itemMetrics.distanceMeters)
                  : facility.distanceLabel;
              const secondaryTags = [
                itemDist,
                `${facility.spotsOpen} open`,
                facility.covered ? 'Open 24/7' : 'Valet',
              ].join(' · ');

              return (
                <button
                  key={facility.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectFacility(facility)}
                  className={`min-h-[56px] px-4 py-3 rounded-[14px] border text-left transition-colors duration-150 shrink-0 flex items-center justify-between gap-3 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    active
                      ? 'bg-[#121D16] border-accent text-on-surface'
                      : 'bg-surface-container border-on-surface/10 text-on-surface-variant hover:bg-surface-container-high hover:border-on-surface/20 hover:text-on-surface'
                  }`}
                >
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span className="text-[14px] leading-5 font-semibold text-on-surface truncate">
                      {facility.name}
                    </span>
                    <span className="text-[12px] leading-4 text-on-surface-variant truncate tabular-nums">
                      {secondaryTags}
                    </span>
                  </div>
                  <span
                    className={`text-[14px] leading-5 font-bold tabular-nums whitespace-nowrap shrink-0 ${
                      active ? 'text-accent' : 'text-on-surface'
                    }`}
                  >
                    {facility.pinLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Selected Space Section Divider + Card */}
      <section
        className="relative z-20 flex flex-col gap-2.5 lg:border-t lg:border-on-surface/10 lg:pt-3.5 shrink-0"
        aria-label="Selected parking facility"
      >
        <div className="hidden lg:flex items-center justify-between px-0.5">
          <span className="text-[11px] leading-4 tracking-[0.08em] uppercase font-semibold text-on-surface-variant">
            Selected Space
          </span>
          <span className="text-[11px] leading-4 text-on-surface-variant truncate">
            {selectedFacility.street}
          </span>
        </div>

        <article className="w-full rounded-[22px] bg-surface-container border border-on-surface/10 p-4 sm:p-5 flex flex-col gap-3.5 shadow-2xl lg:shadow-none">
          <header className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full bg-status-open shrink-0"
                  aria-hidden="true"
                />
                <p className="text-[12px] leading-4 tracking-[0.01em] font-medium text-on-surface-variant tabular-nums truncate">
                  {statusLine}
                </p>
              </div>
              <h1 className="text-[20px] leading-7 tracking-[-0.015em] font-bold text-on-surface truncate">
                {selectedFacility.name}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(selectedFacility.id)}
              aria-label={
                isSaved
                  ? `Remove ${selectedFacility.name} from saved`
                  : `Save ${selectedFacility.name}`
              }
              aria-pressed={isSaved}
              className={`w-[40px] h-[40px] shrink-0 rounded-full border inline-flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                isSaved
                  ? 'bg-accent/15 border-accent/40 text-accent'
                  : 'bg-surface-container-high border-on-surface/10 text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span
                className="material-symbols-outlined text-[19px]"
                style={{
                  fontVariationSettings: isSaved
                    ? "'FILL' 1, 'wght' 500, 'GRAD' 0, 'opsz' 24"
                    : "'FILL' 0, 'wght' 500, 'GRAD' 0, 'opsz' 24",
                }}
                aria-hidden="true"
              >
                bookmark
              </span>
            </button>
          </header>

          {/* Twin Metric Tiles */}
          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-0 rounded-[14px] bg-surface-container-high border border-on-surface/10 p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] leading-4 font-medium text-on-surface-variant">
                  Distance
                </span>
                <span className="material-symbols-outlined text-[16px] text-on-surface-variant" aria-hidden="true">
                  near_me
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="text-[24px] leading-7 tracking-[-0.02em] font-bold text-on-surface tabular-nums">
                  {distanceText}
                </span>
                <span className="text-[13px] leading-5 font-normal text-on-surface-variant tabular-nums">
                  {durationText}
                </span>
              </div>
            </div>

            <div className="min-w-0 rounded-[14px] bg-surface-container-high border border-on-surface/10 p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] leading-4 font-medium text-on-surface-variant">
                  Rate · DH/hr
                </span>
                <span className="text-[13px] font-bold text-on-surface-variant leading-none" aria-hidden="true">
                  P
                </span>
              </div>
              <div className="flex items-baseline gap-1 whitespace-nowrap">
                <span className="text-[24px] leading-7 tracking-[-0.02em] font-bold text-on-surface tabular-nums">
                  {selectedFacility.rateDhPerHr}
                </span>
              </div>
            </div>
          </div>

          <footer>
            <button
              type="button"
              onClick={onStartRoute}
              className="w-full min-h-[48px] px-5 py-3 rounded-full bg-primary text-on-primary text-[15px] leading-5 font-semibold inline-flex items-center justify-center gap-2 transition-opacity duration-150 hover:opacity-90 active:opacity-80 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                alt_route
              </span>
              <span>Select &amp; Route</span>
            </button>
          </footer>
        </article>
      </section>
    </div>
  );
}
