import React from 'react';
import { Trophy, RotateCcw, Home, CheckCircle2, XCircle } from 'lucide-react';
import { FinalPlayerScore } from '../types/game';
import { getCityDisplayName } from '../engine/gameLogic';

interface ResultsScreenProps {
  scores: FinalPlayerScore[];
  onRematch: () => void;
  onHome: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  scores,
  onRematch,
  onHome,
}) => {
  const winner = scores[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 flex flex-col items-center">
      <div className="w-full max-w-4xl space-y-6">
        {/* Winner Celebration */}
        {winner && (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500/20 via-orange-600/15 to-slate-900 border border-amber-500/40 p-6 sm:p-8 text-center shadow-2xl">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-400 mb-3">
              <Trophy className="w-8 h-8" />
            </div>
            <div className="text-xs font-bold uppercase tracking-widest text-amber-400">
              USA Rail Quest Champion 🏀
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold text-white uppercase mt-1">
              {winner.name}
            </h1>
            <div className="mt-2 text-2xl font-extrabold text-amber-300">
              {winner.totalScore} Points
            </div>
          </div>
        )}

        {/* Leaderboard */}
        <div className="space-y-4">
          {scores.map((s, idx) => (
            <div
              key={s.playerId}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-extrabold text-slate-500 w-6">
                    #{idx + 1}
                  </span>
                  <span
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: s.colorHex }}
                  />
                  <span className="text-lg font-bold text-white">{s.name}</span>
                  {s.nbaNetworkBonus > 0 && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 font-semibold">
                      🏀 NBA Network Champ (+{s.nbaNetworkBonus})
                    </span>
                  )}
                </div>
                <div className="text-2xl font-extrabold text-amber-400">
                  {s.totalScore} pts
                </div>
              </div>

              {/* Score Breakdown */}
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-6 gap-2 text-xs">
                <div className="bg-slate-950/80 rounded-lg p-2.5 border border-slate-800/80">
                  <div className="text-slate-400">Routes</div>
                  <div className="font-bold text-white text-sm mt-0.5">+{s.routePoints}</div>
                </div>
                <div className="bg-slate-950/80 rounded-lg p-2.5 border border-slate-800/80">
                  <div className="text-slate-400">Missions</div>
                  <div className="font-bold text-emerald-400 text-sm mt-0.5">
                    +{s.missionPoints}
                    {s.missionPenalty > 0 && (
                      <span className="text-rose-400 ml-1">(-{s.missionPenalty})</span>
                    )}
                  </div>
                </div>
                <div className="bg-slate-950/80 rounded-lg p-2.5 border border-slate-800/80">
                  <div className="text-slate-400">NBA Cities</div>
                  <div className="font-bold text-orange-400 text-sm mt-0.5">+{s.nbaCityBonus}</div>
                </div>
                <div className="bg-slate-950/80 rounded-lg p-2.5 border border-slate-800/80">
                  <div className="text-slate-400">Road Trips</div>
                  <div className="font-bold text-amber-400 text-sm mt-0.5">+{s.roadTripBonus}</div>
                </div>
                <div className="bg-slate-950/80 rounded-lg p-2.5 border border-slate-800/80">
                  <div className="text-slate-400">Events</div>
                  <div className="font-bold text-sky-400 text-sm mt-0.5">+{s.eventBonus}</div>
                </div>
                <div className="bg-slate-950/80 rounded-lg p-2.5 border border-slate-800/80">
                  <div className="text-slate-400">NBA Hubs</div>
                  <div className="font-bold text-white text-sm mt-0.5">{s.nbaCitiesConnected}</div>
                </div>
              </div>

              {/* Completed & Failed Missions */}
              <div className="mt-3 flex flex-wrap gap-2">
                {s.completedMissions.map((m) => (
                  <span
                    key={m.id}
                    className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {getCityDisplayName(m.from)} → {getCityDisplayName(m.to)} (+{m.points})
                  </span>
                ))}
                {s.failedMissions.map((m) => (
                  <span
                    key={m.id}
                    className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    {getCityDisplayName(m.from)} → {getCityDisplayName(m.to)} (-
                    {Math.floor(m.points / 2)})
                  </span>
                ))}
                {s.completedRoadTrips.map((rt) => (
                  <span
                    key={rt.id}
                    className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  >
                    🏀 {rt.name} (+{rt.bonusPoints})
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={onRematch}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-bold cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            Rematch
          </button>
          <button
            onClick={onHome}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold border border-slate-700 cursor-pointer"
          >
            <Home className="w-5 h-5" />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};
