import {useEffect, useRef, useState, type FormEvent} from 'react';

interface VoiceSearchSheetProps {
  onApplyQuery: (query: string) => void;
  onCancel: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const QUICK_SUGGESTIONS = [
  'Under 12 DH/h',
  'Covered garage',
  'EV charger',
];

export function VoiceSearchSheet({
  onApplyQuery,
  onCancel,
}: VoiceSearchSheetProps) {
  const [transcript, setTranscript] = useState('Park near Twin Center');
  const [isMicActive, setIsMicActive] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const win = window as Window & {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'en-US';
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const lastIdx = event.results.length - 1;
        if (lastIdx >= 0) {
          const text = event.results[lastIdx]?.[0]?.transcript?.trim();
          if (text) {
            setTranscript(text);
            if (event.results[lastIdx].isFinal) {
              setIsMicActive(false);
              onApplyQuery(text);
            }
          }
        }
      };

      recognition.onerror = () => {
        setIsMicActive(false);
      };

      recognition.onend = () => {
        setIsMicActive(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsMicActive(true);
    } catch {
      setIsMicActive(false);
    }

    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors when speech recognition wasn't started
      }
    };
  }, [onApplyQuery]);

  const handleSubmitForm = (e: FormEvent) => {
    e.preventDefault();
    const target = customInput.trim() || transcript;
    onApplyQuery(target);
  };

  return (
    <>
      {/* Top Floating Header (Active Mic State) */}
      <header className="relative z-20 flex items-center justify-between gap-3">
        <div className="min-h-[48px] px-4 rounded-full bg-surface-container border border-on-surface/10 text-on-surface text-[14px] leading-5 font-medium inline-flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full bg-status-open shrink-0"
            aria-hidden="true"
          />
          <span>Park Now • Connected Car</span>
        </div>

        <button
          type="button"
          onClick={onCancel}
          aria-label="Stop voice search"
          className="w-[48px] h-[48px] shrink-0 rounded-full bg-accent text-on-accent inline-flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            mic
          </span>
        </button>
      </header>

      {/* Bottom Voice Listening Sheet */}
      <section className="relative z-20" aria-label="Voice search listening">
        <article className="w-full rounded-[24px] bg-surface-container border border-on-surface/10 p-5 flex flex-col items-center text-center gap-5 shadow-2xl">
          {/* Concentric Mint Listening Ring */}
          <div className="relative flex items-center justify-center py-2">
            <div className="w-32 h-32 rounded-full border border-accent/20 flex items-center justify-center animate-voice-ring">
              <div className="w-24 h-24 rounded-full border border-accent/40 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => onApplyQuery(transcript)}
                  aria-label={`Search for ${transcript}`}
                  className="w-16 h-16 rounded-full bg-accent text-on-accent flex items-center justify-center cursor-pointer transition-transform duration-150 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="material-symbols-outlined text-[28px]" aria-hidden="true">
                    graphic_eq
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center justify-center gap-2">
              <span
                className="w-2 h-2 rounded-full bg-status-open shrink-0"
                aria-hidden="true"
              />
              <span className="text-[12px] leading-4 tracking-[0.01em] font-medium text-accent">
                {isMicActive
                  ? 'Listening • Hands-free active'
                  : 'Voice ready • Hands-free active'}
              </span>
            </div>
            <h1 className="text-[26px] leading-8 tracking-[-0.02em] font-bold text-on-surface text-balance">
              “{transcript}”
            </h1>
            <p className="text-[14px] leading-5 font-normal text-on-surface-variant text-balance">
              Speak a Casablanca landmark, street, or max rate
            </p>
          </div>

          {/* Quick Voice Suggestion Capsules */}
          <div className="w-full flex flex-wrap items-center justify-center gap-3">
            {QUICK_SUGGESTIONS.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => onApplyQuery(label)}
                className="min-h-[44px] px-4 rounded-full bg-surface-container-high border border-on-surface/10 text-on-surface text-[14px] leading-5 font-medium inline-flex items-center justify-center transition-colors duration-150 hover:border-accent/40 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {label}
              </button>
            ))}
          </div>

          {/* Hands-free / keyboard fallback bar for environments without microphone access */}
          <form onSubmit={handleSubmitForm} className="w-full flex items-center gap-2">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="Or type landmark (e.g. Racine, Bd d'Anfa)"
              aria-label="Search Casablanca landmark or street"
              className="flex-1 min-h-[44px] px-4 rounded-full bg-surface-container-high border border-on-surface/10 text-[14px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-accent/60"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-full bg-primary text-on-primary text-[14px] font-semibold cursor-pointer hover:opacity-90 transition-opacity shrink-0"
            >
              Go
            </button>
          </form>

          {/* Cancel Action */}
          <button
            type="button"
            onClick={onCancel}
            className="w-full min-h-[52px] px-5 py-3 rounded-full bg-surface-container-high border border-on-surface/10 text-on-surface text-[16px] leading-[22px] font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-150 hover:bg-outline cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span>Cancel</span>
          </button>
        </article>
      </section>
    </>
  );
}
