import React from 'react';
import { Train, Play, BookOpen, Trophy, RotateCcw, MapPin } from 'lucide-react';

interface HomeScreenProps {
  hasSavedGame: boolean;
  onContinueGame: () => void;
  onNewGame: () => void;
  onOpenHowToPlay: () => void;
  onOpenHistory: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  hasSavedGame,
  onContinueGame,
  onNewGame,
  onOpenHowToPlay,
  onOpenHistory,
}) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative ambient gradients */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />

      <div className="relative z-10 w-full max-w-lg bg-slate-900/90 backdrop-blur border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-400 text-xs font-semibold tracking-wider uppercase mb-4">
            <span>🏀</span> NBA Basketball Edition <span>🚆</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white uppercase">
            USA Rail Quest
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-400 max-w-md">
            Build coast-to-coast railway routes across all 27 US NBA markets, complete destination missions, and score NBA Road Trip bonuses.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2 w-full text-center">
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5">
              <div className="text-lg font-bold text-orange-400">27</div>
              <div className="text-[11px] text-slate-400">NBA Markets</div>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5">
              <div className="text-lg font-bold text-sky-400">2–5</div>
              <div className="text-[11px] text-slate-400">Players</div>
            </div>
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5">
              <div className="text-lg font-bold text-amber-400">6</div>
              <div className="text-[11px] text-slate-400">NBA Road Trips</div>
            </div>
          </div>

          <div className="mt-7 w-full space-y-3">
            {hasSavedGame && (
              <button
                onClick={onContinueGame}
                className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shadow-lg shadow-emerald-900/30 transition cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
                Continue Saved Game
              </button>
            )}

            <button
              onClick={onNewGame}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 px-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-bold shadow-lg shadow-orange-900/30 transition cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              New Game
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={onOpenHowToPlay}
                className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium border border-slate-700 transition cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-sky-400" />
                How to Play
              </button>
              <button
                onClick={onOpenHistory}
                className="flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium border border-slate-700 transition cursor-pointer"
              >
                <Trophy className="w-4 h-4 text-amber-400" />
                Game History
              </button>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Train className="w-3.5 h-3.5" /> 30 Trains / Player
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> 35 US Cities
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
