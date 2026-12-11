import {type FilterMode} from '../data/parkingFacilities';

interface TopControlsProps {
  filterMode: FilterMode;
  voiceFilterLabel: string | null;
  savedCount: number;
  onChangeFilter: (mode: FilterMode) => void;
  onOpenVoiceSearch: () => void;
  onClearVoiceFilter: () => void;
}

export function TopControls({
  filterMode,
  voiceFilterLabel,
  savedCount,
  onChangeFilter,
  onOpenVoiceSearch,
  onClearVoiceFilter,
}: TopControlsProps) {
  const filters: Array<{id: FilterMode; label: string}> = [
    {id: 'near_me', label: 'Near Me'},
    {id: 'along_route', label: 'Along Route'},
    {id: 'saved', label: savedCount > 0 ? `Saved (${savedCount})` : 'Saved'},
  ];

  return (
    <header className="relative z-20 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-h-[48px] px-4 rounded-full bg-surface-container border border-on-surface/10 text-on-surface text-[14px] leading-5 font-medium inline-flex items-center gap-2 max-w-[calc(100%-60px)]">
          <span
            className="w-2 h-2 rounded-full bg-status-open shrink-0"
            aria-hidden="true"
          />
          <span className="truncate">
            {voiceFilterLabel ?? 'Park Now • Connected Car'}
          </span>
          {voiceFilterLabel && (
            <button
              type="button"
              onClick={onClearVoiceFilter}
              aria-label="Clear voice filter"
              className="ml-1 w-6 h-6 rounded-full hover:bg-surface-container-high inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenVoiceSearch}
          aria-label="Voice search"
          className="w-[48px] h-[48px] shrink-0 rounded-full bg-surface-container border border-on-surface/10 text-on-surface inline-flex items-center justify-center transition-colors duration-150 hover:bg-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            mic
          </span>
        </button>
      </div>

      <nav
        aria-label="Parking discovery filters"
        className="flex items-center gap-3 overflow-x-auto no-scrollbar"
      >
        {filters.map((item) => {
          const isActive = filterMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChangeFilter(item.id)}
              className={`min-h-[44px] px-4 rounded-full text-[14px] leading-5 font-medium inline-flex items-center justify-center shrink-0 whitespace-nowrap transition-colors duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                isActive
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container border border-on-surface/10 text-on-surface hover:bg-surface-container-high'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
