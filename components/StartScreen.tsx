
import React, { useState } from 'react';
import { GameMode, DifficultyLevel } from '../types';

interface StartScreenProps {
  onStartQuiz: (mode: GameMode, difficulty: DifficultyLevel, continents: string[]) => void;
  onStartLearning: () => void;
}

const CONTINENTS = ['All Continents', 'Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'];

const StartScreen: React.FC<StartScreenProps> = ({ onStartQuiz, onStartLearning }) => {
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(DifficultyLevel.Easy);
  const [mode, setMode] = useState<GameMode>(GameMode.Classic);
  const [selectedContinents, setSelectedContinents] = useState<string[]>(['All Continents']);

  const modeDescriptions: Record<GameMode, string> = {
    [GameMode.Classic]: "Answer 10 questions. Points are awarded based on how many tries it takes.",
    [GameMode.Timed]: "Answer as many questions as you can in 60 seconds. Speed and accuracy are key!",
  };

  const handleContinentToggle = (continent: string) => {
    if (continent === 'All Continents') {
      setSelectedContinents(['All Continents']);
      return;
    }
    
    const newSelection = selectedContinents.filter(c => c !== 'All Continents');
    
    if (newSelection.includes(continent)) {
      const filtered = newSelection.filter(c => c !== continent);
      setSelectedContinents(filtered.length === 0 ? ['All Continents'] : filtered);
    } else {
      setSelectedContinents([...newSelection, continent]);
    }
  };


  return (
    <div className="text-center p-6 bg-slate-800 rounded-2xl shadow-2xl animate-pop">
      <h1 className="text-5xl md:text-6xl font-extrabold text-cyan-400 mb-2">FlagMatch</h1>
      <p className="text-lg text-slate-300 mb-8">Test your knowledge of world flags!</p>

      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold mb-3 text-slate-100">Choose Difficulty</h2>
          <div className="flex justify-center gap-2 md:gap-4">
            {Object.values(DifficultyLevel).map((level) => (
              <button
                key={level}
                onClick={() => setDifficulty(level)}
                className={`w-full md:w-auto px-4 py-2 font-bold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                  difficulty === level
                    ? 'bg-cyan-500 text-white shadow-lg scale-105'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div>
           <h2 className="text-xl font-semibold mb-3 text-slate-100">Filter by Continent</h2>
          <div className="flex flex-wrap justify-center gap-2">
            {CONTINENTS.map((continent) => (
              <button
                key={continent}
                onClick={() => handleContinentToggle(continent)}
                className={`px-3 py-1.5 text-sm font-semibold rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                  selectedContinents.includes(continent)
                    ? 'bg-cyan-500 text-white shadow-md'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                }`}
              >
                {continent}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-3 text-slate-100">Choose Mode</h2>
          <div className="flex flex-col items-center gap-2 md:gap-4">
            <div className="flex justify-center w-full gap-2 md:gap-4">
              {Object.values(GameMode).map((gameMode) => (
                <button
                  key={gameMode}
                  onClick={() => setMode(gameMode)}
                  className={`w-full md:w-auto px-4 py-2 font-bold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 ${
                    mode === gameMode
                      ? 'bg-cyan-500 text-white shadow-lg scale-105'
                      : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                  }`}
                >
                  {gameMode}
                </button>
              ))}
            </div>
            <p className="text-sm text-slate-400 mt-2 h-10 flex items-center justify-center px-2">{modeDescriptions[mode]}</p>
          </div>
        </div>
      </div>
      
      <div className="mt-6 flex flex-col space-y-4">
        <button
            onClick={() => onStartQuiz(mode, difficulty, selectedContinents)}
            className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 text-xl rounded-lg transition-transform transform hover:scale-105 shadow-xl focus:outline-none focus:ring-2 focus:ring-green-400"
        >
            Start Quiz
        </button>
         <button
            onClick={onStartLearning}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-lg transition-transform transform hover:scale-105 shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
            Learning Mode
        </button>
      </div>
    </div>
  );
};

export default StartScreen;