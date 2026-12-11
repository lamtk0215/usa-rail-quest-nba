import { useState, useEffect, useMemo } from 'react';
import { GameState, GameHistoryEntry, TrainColor } from './types/game';
import {
  createNewGame,
  drawFaceUpCard,
  drawDeckCard,
  claimRoute,
  startDrawMissions,
  confirmKeepMissions,
  drawEventCard,
  calculateFinalScores,
  PlayerSetupInput,
} from './engine/gameLogic';
import {
  loadCurrentGame,
  saveCurrentGame,
  loadGameHistory,
  saveGameToHistory,
  clearGameHistory,
} from './engine/storage';
import { HomeScreen } from './components/HomeScreen';
import { SetupScreen } from './components/SetupScreen';
import { GameBoard } from './components/GameBoard';
import { ResultsScreen } from './components/ResultsScreen';
import { HowToPlayModal } from './components/HowToPlayModal';
import { HistoryModal } from './components/HistoryModal';

type Screen = 'home' | 'setup' | 'game' | 'results';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [game, setGame] = useState<GameState | null>(() => loadCurrentGame());
  const [history, setHistory] = useState<GameHistoryEntry[]>(() => loadGameHistory());
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Persist active game to LocalStorage
  useEffect(() => {
    if (game && !game.isFinished) {
      saveCurrentGame(game);
    }
  }, [game]);

  const finalScores = useMemo(() => {
    if (!game || !game.isFinished) return [];
    return calculateFinalScores(game);
  }, [game]);

  // Save finished game to history automatically
  useEffect(() => {
    if (game?.isFinished && finalScores.length > 0) {
      const winner = finalScores[0];
      const entry: GameHistoryEntry = {
        id: game.id,
        date: Date.now(),
        winnerName: winner.name,
        winnerColor: winner.colorHex,
        winnerScore: winner.totalScore,
        players: finalScores.map((s) => ({
          name: s.name,
          colorHex: s.colorHex,
          score: s.totalScore,
        })),
        turns: game.turnNumber,
      };
      const updated = saveGameToHistory(entry);
      setHistory(updated);
      saveCurrentGame(null);
      setScreen('results');
    }
  }, [game?.isFinished, game?.id, game?.turnNumber, finalScores]);

  const handleStartNewGame = (playersInput: PlayerSetupInput[]) => {
    const newGame = createNewGame(playersInput);
    setGame(newGame);
    setScreen('game');
  };

  const handleRematch = () => {
    if (!game) {
      setScreen('setup');
      return;
    }
    const rematchInput: PlayerSetupInput[] = game.players.map((p) => ({
      name: p.name,
      colorId: p.colorId,
    }));
    handleStartNewGame(rematchInput);
  };

  const updateGame = (updater: (prev: GameState) => GameState) => {
    setGame((prev) => (prev ? updater(prev) : prev));
  };

  const handleFinishEarly = () => {
    updateGame((prev) => ({ ...prev, isFinished: true }));
  };

  return (
    <>
      {screen === 'home' && (
        <HomeScreen
          hasSavedGame={Boolean(game && !game.isFinished)}
          onContinueGame={() => setScreen('game')}
          onNewGame={() => setScreen('setup')}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onOpenHistory={() => setShowHistory(true)}
        />
      )}

      {screen === 'setup' && (
        <SetupScreen
          onBack={() => setScreen('home')}
          onStartGame={handleStartNewGame}
        />
      )}

      {screen === 'game' && game && (
        <GameBoard
          game={game}
          onDrawFaceUp={(idx) => updateGame((g) => drawFaceUpCard(g, idx))}
          onDrawDeck={() => updateGame((g) => drawDeckCard(g))}
          onClaimRoute={(routeId, color?: TrainColor) =>
            updateGame((g) => claimRoute(g, routeId, color))
          }
          onStartDrawMissions={() => updateGame((g) => startDrawMissions(g))}
          onConfirmMissions={(ids) => updateGame((g) => confirmKeepMissions(g, ids))}
          onDrawEvent={() => updateGame((g) => drawEventCard(g))}
          onFinishEarly={handleFinishEarly}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
          onGoHome={() => setScreen('home')}
        />
      )}

      {screen === 'results' && game && (
        <ResultsScreen
          scores={finalScores}
          onRematch={handleRematch}
          onHome={() => setScreen('home')}
        />
      )}

      {showHowToPlay && (
        <HowToPlayModal onClose={() => setShowHowToPlay(false)} />
      )}

      {showHistory && (
        <HistoryModal
          history={history}
          onClear={() => {
            clearGameHistory();
            setHistory([]);
          }}
          onClose={() => setShowHistory(false)}
        />
      )}
    </>
  );
}
