
import React, { useState, useCallback } from 'react';
import { GameMode, DifficultyLevel, GameState } from './types';
import StartScreen from './components/StartScreen';
import QuizScreen from './components/QuizScreen';
import EndScreen from './components/EndScreen';
import LearningModeScreen from './components/LearningModeScreen';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({ status: 'start' });

  const handleStartQuiz = useCallback((mode: GameMode, difficulty: DifficultyLevel, continents: string[]) => {
    setGameState({ status: 'playing', mode, difficulty, continents });
  }, []);
  
  const handleStartLearning = useCallback(() => {
    setGameState({ status: 'learning' });
  }, []);

  const handleEndQuiz = useCallback((score: number) => {
    if (gameState.status === 'playing') {
      setGameState({ status: 'finished', score, mode: gameState.mode });
    }
  }, [gameState]);
  
  const handleRestart = useCallback(() => {
    setGameState({ status: 'start' });
  }, []);

  const renderScreen = () => {
    switch (gameState.status) {
      case 'playing':
        return (
          <QuizScreen
            mode={gameState.mode}
            difficulty={gameState.difficulty}
            continents={gameState.continents}
            onEndQuiz={handleEndQuiz}
            onQuit={handleRestart}
          />
        );
      case 'finished':
        return (
          <EndScreen
            score={gameState.score}
            mode={gameState.mode}
            onRestart={handleRestart}
          />
        );
      case 'learning':
        return <LearningModeScreen onBack={handleRestart} />;
      case 'start':
      default:
        return (
          <StartScreen 
            onStartQuiz={handleStartQuiz}
            onStartLearning={handleStartLearning}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-2xl mx-auto">
        <div key={gameState.status} className="animate-fadeIn">
            {renderScreen()}
        </div>
      </div>
    </div>
  );
};

export default App;