import React, { useState } from 'react';
import { ArrowLeft, Users, Play } from 'lucide-react';
import { PLAYER_COLORS } from '../data/usaMap';
import { PlayerSetupInput } from '../engine/gameLogic';

interface SetupScreenProps {
  onBack: () => void;
  onStartGame: (players: PlayerSetupInput[]) => void;
}

const DEFAULT_NAMES = ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5'];

export const SetupScreen: React.FC<SetupScreenProps> = ({ onBack, onStartGame }) => {
  const [playerCount, setPlayerCount] = useState(2);
  const [names, setNames] = useState<string[]>([...DEFAULT_NAMES]);
  const [colorIds, setColorIds] = useState<string[]>(
    PLAYER_COLORS.map((c) => c.id)
  );

  const handleColorSelect = (playerIdx: number, colorId: string) => {
    setColorIds((prev) => {
      const next = [...prev];
      const existingIdx = next.findIndex((c, i) => i < playerCount && c === colorId);
      if (existingIdx !== -1 && existingIdx !== playerIdx) {
        // Swap colors so every player keeps a unique color
        next[existingIdx] = next[playerIdx];
      }
      next[playerIdx] = colorId;
      return next;
    });
  };

  const handleStart = () => {
    const setup: PlayerSetupInput[] = Array.from({ length: playerCount }, (_, i) => ({
      name: names[i].trim() || `Player ${i + 1}`,
      colorId: colorIds[i],
    }));
    onStartGame(setup);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
            <Users className="w-4 h-4" />
            Match Setup
          </div>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold text-white uppercase tracking-tight">
          Configure Players
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Each player starts with 30 train pieces, 4 train cards, and 3 destination missions.
        </p>

        {/* Player Count Selector */}
        <div className="mt-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Number of Players
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[2, 3, 4, 5].map((count) => (
              <button
                key={count}
                onClick={() => setPlayerCount(count)}
                className={`py-2.5 rounded-xl font-bold text-sm border transition cursor-pointer ${
                  playerCount === count
                    ? 'bg-orange-500 text-slate-950 border-orange-400 shadow-lg shadow-orange-900/30'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {count} Players
              </button>
            ))}
          </div>
        </div>

        {/* Player Rows */}
        <div className="mt-6 space-y-3">
          {Array.from({ length: playerCount }, (_, idx) => (
            <div
              key={idx}
              className="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800"
            >
              <div className="flex items-center gap-2.5 flex-1">
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0"
                  style={{
                    backgroundColor:
                      PLAYER_COLORS.find((c) => c.id === colorIds[idx])?.hex ?? '#ef4444',
                  }}
                />
                <input
                  type="text"
                  value={names[idx]}
                  maxLength={18}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNames((prev) => prev.map((n, i) => (i === idx ? val : n)));
                  }}
                  placeholder={`Player ${idx + 1}`}
                  className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-lg px-3 py-2 text-sm text-white outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5">
                {PLAYER_COLORS.map((col) => {
                  const selected = colorIds[idx] === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => handleColorSelect(idx, col.id)}
                      title={col.name}
                      className={`w-7 h-7 rounded-full border-2 transition cursor-pointer ${
                        selected
                          ? 'border-white scale-110 ring-2 ring-amber-400/50'
                          : 'border-slate-900 opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: col.hex }}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleStart}
          className="mt-7 w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-bold text-base shadow-lg shadow-orange-900/30 transition cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          Start USA Rail Quest
        </button>
      </div>
    </div>
  );
};
