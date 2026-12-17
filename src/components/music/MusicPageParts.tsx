import { ArrowLeft, Play, Shuffle } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { navigate } from "../../hooks/useHashRoute";
import { EmptyState } from "../AsyncStates";

export function BackButton({ to, label }: { to: string; label: string }) {
  return (
    <button
      type="button"
      onClick={() => navigate(to)}
      className="inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-medium text-white transition-colors hover:bg-white/20 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
    >
      <ArrowLeft className="h-4 w-4" />
      <span>{label}</span>
    </button>
  );
}

export function LibraryActionButtons({
  onPlay,
  onShuffle,
  disabled = false,
}: {
  onPlay: () => void;
  onShuffle: () => void;
  disabled?: boolean;
}) {
  const base =
    "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold transition-transform active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#050505]";
  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
      <button type="button" onClick={onPlay} disabled={disabled} className={`${base} theme-btn-primary px-7 text-base shadow-xl shadow-black/25`}>
        <Play className="h-5 w-5 fill-black text-black" />
        <span>Play</span>
      </button>
      <button type="button" onClick={onShuffle} disabled={disabled} className={`${base} hero-action-pill text-white`}>
        <Shuffle className="h-4 w-4" />
        <span>Shuffle</span>
      </button>
    </div>
  );
}

export function MusicNotFound({
  icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
}) {
  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-[1400px] px-6 pb-44 pt-28 lg:px-16">
      <BackButton to="/music/library" label="Back to Library" />
      <EmptyState icon={icon} title={title} description={description} className="mt-8">
        <button
          type="button"
          onClick={() => navigate("/music")}
          className="mt-1 h-10 rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors hover:bg-white/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Go to Music Home
        </button>
      </EmptyState>
    </main>
  );
}

/** Shared loading skeleton for music pages. */
export function MusicDetailSkeleton() {
  return (
    <main className="relative z-10 mx-auto min-h-screen max-w-[1400px] animate-pulse px-6 pb-44 pt-28 lg:px-16" aria-busy="true" aria-label="Loading">
      <div className="h-10 w-36 rounded-full bg-white/[0.06]" />
      <div className="mt-8 flex flex-col items-center gap-6 sm:flex-row sm:items-end">
        <div className="h-44 w-44 shrink-0 rounded-2xl bg-white/[0.06] sm:h-52 sm:w-52 lg:h-60 lg:w-60" />
        <div className="w-full flex-1 space-y-4">
          <div className="mx-auto h-3 w-20 rounded bg-white/[0.06] sm:mx-0" />
          <div className="mx-auto h-12 w-2/3 rounded-xl bg-white/[0.07] sm:mx-0" />
          <div className="mx-auto h-4 w-1/2 rounded bg-white/[0.05] sm:mx-0" />
          <div className="mx-auto h-12 w-44 rounded-full bg-white/[0.06] sm:mx-0" />
        </div>
      </div>
      <div className="mt-10 space-y-2">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex items-center gap-3 rounded-xl px-3 py-2">
            <div className="h-10 w-10 rounded-lg bg-white/[0.06]" />
            <div className="h-4 flex-1 rounded bg-white/[0.06]" />
            <div className="hidden h-4 w-40 rounded bg-white/[0.05] lg:block" />
            <div className="h-4 w-10 rounded bg-white/[0.05]" />
          </div>
        ))}
      </div>
    </main>
  );
}

export function MusicGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid animate-pulse grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 lg:gap-6" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <div className="aspect-square w-full rounded-xl bg-white/[0.06]" />
          <div className="mt-2.5 h-3.5 w-3/4 rounded bg-white/[0.06]" />
          <div className="mt-1.5 h-3 w-1/2 rounded bg-white/[0.05]" />
        </div>
      ))}
    </div>
  );
}
