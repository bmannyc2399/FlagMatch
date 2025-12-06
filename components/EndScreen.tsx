
import React from 'react';
import { GameMode } from '../types';

interface EndScreenProps {
  score: number;
  mode: GameMode;
  onRestart: () => void;
}

const getEndScreenMessage = (score: number, mode: GameMode): string => {
  if (mode === GameMode.Timed) {
    if (score > 20) return "Incredible speed! You're a true flag master!";
    if (score > 10) return "Great job! That's a solid score.";
    if (score > 5) return "Nice try! Keep practicing to get faster.";
    return "Keep learning the flags, you'll get quicker!";
  }
  
  // Classic Mode (max score is 100)
  const percentage = (score / 100) * 100;
  if (percentage >= 90) return "Perfect score! You're a geography genius!";
  if (percentage >= 70) return "Excellent work! You really know your flags.";
  if (percentage >= 50) return "Good job! You've got a solid foundation.";
  return "You're on your way! Keep practicing.";
};

const EndScreen: React.FC<EndScreenProps> = ({ score, mode, onRestart }) => {
  const message = getEndScreenMessage(score, mode);

  return (
    <div className="text-center p-8 bg-slate-800 rounded-2xl shadow-2xl animate-pop">
      <h2 className="text-4xl font-bold mb-2 text-cyan-400">
        {mode === GameMode.Timed ? "Time's Up!" : "Quiz Complete!"}
      </h2>
      <p className="text-md text-slate-400 mb-4">{message}</p>
      <p className="text-xl text-slate-300 mb-2">Your Final Score:</p>
      <p className="text-6xl font-extrabold text-white mb-8">{score}</p>
      <button
        onClick={onRestart}
        className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 text-xl rounded-lg transition-transform transform hover:scale-105 shadow-xl focus:outline-none focus:ring-2 focus:ring-green-400"
      >
        Play Again
      </button>
    </div>
  );
};

export default EndScreen;