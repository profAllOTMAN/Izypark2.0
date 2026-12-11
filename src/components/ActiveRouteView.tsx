import {useEffect, useState} from 'react';
import {
  formatDistanceMeters,
  formatDurationMinutes,
  maneuverToMaterialIcon,
  type ParkingFacility,
} from '../data/parkingFacilities';
import {type ComputedRouteData} from './CasablancaMap';

interface ActiveRouteViewProps {
  facility: ParkingFacility;
  routeMetrics?: ComputedRouteData;
  onEndRoute: () => void;
}

export function ActiveRouteView({
  facility,
  routeMetrics,
  onEndRoute,
}: ActiveRouteViewProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [gateOpened, setGateOpened] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  const steps =
    routeMetrics && routeMetrics.steps.length > 0
      ? routeMetrics.steps
      : facility.fallbackTurnByTurn;

  const activeStep = steps[Math.min(stepIndex, steps.length - 1)] ?? steps[0];

  useEffect(() => {
    setStepIndex(0);
    setGateOpened(false);
    setSessionSeconds(0);
  }, [facility.id]);

  useEffect(() => {
    if (!gateOpened) return;
    const interval = window.setInterval(() => {
      setSessionSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [gateOpened]);

  const distanceText =
    routeMetrics && routeMetrics.distanceMeters > 0
      ? formatDistanceMeters(routeMetrics.distanceMeters)
      : facility.distanceLabel;

  const arrivalText =
    routeMetrics && routeMetrics.durationMillis > 0
      ? formatDurationMinutes(routeMetrics.durationMillis).short
      : facility.arrivalDuration;

  const formattedTimer = `${String(Math.floor(sessionSeconds / 60)).padStart(2, '0')}:${String(
    sessionSeconds % 60
  ).padStart(2, '0')}`;

  const handleCycleStep = () => {
    if (steps.length <= 1) return;
    setStepIndex((prev) => (prev + 1) % steps.length);
  };

  return (
    <div className="flex flex-col justify-between h-full gap-4">
      {/* Top Turn-by-Turn Guidance Banner */}
      <header className="relative z-20 pointer-events-auto shrink-0">
        <button
          type="button"
          onClick={handleCycleStep}
          aria-label="Next navigation instruction"
          className="w-full text-left rounded-[20px] bg-surface-container border border-on-surface/10 p-4 flex items-center gap-4 shadow-xl lg:shadow-none transition-colors duration-150 hover:bg-surface-container-high cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <div className="w-12 h-12 rounded-[14px] bg-accent text-on-accent flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[26px]" aria-hidden="true">
              {gateOpened
                ? 'check_circle'
                : maneuverToMaterialIcon(activeStep?.maneuver)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[24px] leading-7 tracking-[-0.02em] font-bold text-on-surface tabular-nums">
                {gateOpened ? 'Arrived' : activeStep?.distanceText ?? '120 m'}
              </span>
              {!gateOpened && steps.length > 1 && (
                <span className="text-[12px] text-on-surface-variant tabular-nums whitespace-nowrap">
                  Step {stepIndex + 1}/{steps.length}
                </span>
              )}
            </div>
            <p className="text-[14px] leading-5 font-normal text-on-surface-variant text-pretty">
              {gateOpened
                ? `Proceed inside to Bay ${facility.bayCode} on Level ${facility.bayLevel}`
                : activeStep?.instruction ?? `Turn right onto ${facility.street}`}
            </p>
          </div>
        </button>
      </header>

      {/* Cockpit Scrollable Turn-by-Turn Steps List */}
      <section
        aria-label="Route steps"
        className="hidden lg:flex lg:flex-col lg:gap-2 lg:flex-1 lg:min-h-0 pointer-events-auto"
      >
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[11px] leading-4 tracking-[0.08em] uppercase font-bold text-accent">
            Route Guidance
          </span>
          <span className="text-[11px] leading-4 tracking-[0.06em] uppercase font-medium text-on-surface-variant tabular-nums">
            {steps.length} {steps.length === 1 ? 'step' : 'steps'}
          </span>
        </div>
        <div className="flex flex-col gap-2 overflow-y-auto no-scrollbar pr-0.5 flex-1 min-h-0">
          {steps.map((step, idx) => {
            const isCurrent = idx === stepIndex;
            return (
              <button
                key={`${idx}-${step.instruction}`}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`px-3.5 py-2.5 rounded-[14px] border text-left transition-colors duration-150 flex items-center gap-3 cursor-pointer ${
                  isCurrent
                    ? 'bg-[#121D16] border-accent text-on-surface'
                    : 'bg-surface-container border-on-surface/10 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[18px] shrink-0 ${
                    isCurrent ? 'text-accent' : 'text-on-surface-variant'
                  }`}
                  aria-hidden="true"
                >
                  {maneuverToMaterialIcon(step.maneuver)}
                </span>
                <span className="text-[13px] leading-4 flex-1 truncate">
                  {step.instruction}
                </span>
                <span className="text-[12px] font-semibold tabular-nums whitespace-nowrap shrink-0 text-on-surface-variant">
                  {step.distanceText}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Active Route & Gate Entry Sheet */}
      <section
        className="relative z-20 pointer-events-auto shrink-0 lg:border-t lg:border-on-surface/10 lg:pt-3.5"
        aria-label="Active route and gate entry"
      >
        <article className="w-full rounded-[22px] bg-surface-container border border-on-surface/10 p-4 sm:p-5 flex flex-col gap-3.5 shadow-2xl lg:shadow-none">
          <header className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full bg-status-open shrink-0"
                aria-hidden="true"
              />
              <p className="text-[12px] leading-4 tracking-[0.01em] font-medium text-accent tabular-nums">
                {gateOpened
                  ? `Gate open • Plate ${facility.plateNumber} • Session ${formattedTimer}`
                  : 'Gate linked • Plate recognition ready'}
              </p>
            </div>
            <h1 className="text-[20px] leading-7 tracking-[-0.015em] font-bold text-on-surface">
              {facility.name}
            </h1>
          </header>

          <div className="grid grid-cols-[1.2fr_1fr] gap-3">
            <div className="min-w-0 rounded-[14px] bg-surface-container-high border border-on-surface/10 p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] leading-4 font-medium text-on-surface-variant">
                  {gateOpened ? 'Session' : 'Arrival'}
                </span>
                <span className="material-symbols-outlined text-[16px] text-on-surface-variant" aria-hidden="true">
                  schedule
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="text-[24px] leading-7 tracking-[-0.02em] font-bold text-on-surface tabular-nums">
                  {gateOpened ? formattedTimer : arrivalText}
                </span>
                <span className="text-[13px] leading-5 font-normal text-on-surface-variant tabular-nums">
                  {gateOpened ? `(${facility.pinLabel})` : `(${distanceText})`}
                </span>
              </div>
            </div>

            <div className="min-w-0 rounded-[14px] bg-surface-container-high border border-on-surface/10 p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] leading-4 font-medium text-on-surface-variant">
                  Bay
                </span>
                <span className="text-[13px] font-bold text-on-surface-variant leading-none" aria-hidden="true">
                  P
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 whitespace-nowrap">
                <span className="text-[24px] leading-7 tracking-[-0.02em] font-bold text-on-surface tabular-nums">
                  {facility.bayCode}
                </span>
                <span className="text-[13px] leading-5 font-normal text-on-surface-variant">
                  {facility.bayLevel}
                </span>
              </div>
            </div>
          </div>

          <footer className="grid grid-cols-[1fr_1.4fr] gap-3">
            <button
              type="button"
              onClick={onEndRoute}
              className="min-h-[48px] px-4 py-3 rounded-full bg-surface-container-high border border-on-surface/10 text-on-surface text-[15px] leading-5 font-semibold inline-flex items-center justify-center transition-colors duration-150 hover:bg-outline cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span>End Route</span>
            </button>
            <button
              type="button"
              onClick={() => setGateOpened((prev) => !prev)}
              className={`min-h-[48px] px-4 py-3 rounded-full text-[15px] leading-5 font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                gateOpened
                  ? 'bg-accent text-on-accent focus-visible:outline-accent'
                  : 'bg-primary text-on-primary hover:opacity-90 focus-visible:outline-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                {gateOpened ? 'lock_open' : 'sensor_door'}
              </span>
              <span>{gateOpened ? 'Gate Open' : 'Open Gate'}</span>
            </button>
          </footer>
        </article>
      </section>
    </div>
  );
}
