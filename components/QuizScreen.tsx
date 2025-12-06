import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { GameMode, DifficultyLevel, Country } from '../types';
import { COUNTRIES } from '../data/countries';

// Helper function to shuffle an array
const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

interface QuizScreenProps {
  mode: GameMode;
  difficulty: DifficultyLevel;
  continents: string[];
  onEndQuiz: (score: number) => void;
  onQuit: () => void;
}

const CorrectIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-300 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
  </svg>
);

const IncorrectIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-300 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
  </svg>
);


const QuizScreen: React.FC<QuizScreenProps> = ({ mode, difficulty, continents, onEndQuiz, onQuit }) => {
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(mode === GameMode.Timed ? 60 : null);
  const [questions, setQuestions] = useState<Country[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [options, setOptions] = useState<Country[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answerStatus, setAnswerStatus] = useState<'correct' | 'incorrect' | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [incorrectAnswers, setIncorrectAnswers] = useState<string[]>([]);
  const [showStreakBonus, setShowStreakBonus] = useState(false);

  const questionPool = useMemo(() => {
    const difficulties =
      difficulty === DifficultyLevel.Easy
        ? [DifficultyLevel.Easy]
        : difficulty === DifficultyLevel.Medium
        ? [DifficultyLevel.Easy, DifficultyLevel.Medium]
        : [DifficultyLevel.Easy, DifficultyLevel.Medium, DifficultyLevel.Hard];
    
    const filteredByDifficulty = COUNTRIES.filter(c => difficulties.includes(c.difficulty));

    if (continents.includes('All Continents')) {
      return filteredByDifficulty;
    }

    return filteredByDifficulty.filter(c => continents.includes(c.continent));

  }, [difficulty, continents]);

  const setupNextQuestion = useCallback(() => {
    if (mode === GameMode.Classic && currentQuestionIndex >= 9) { // 10 questions for classic
        onEndQuiz(score);
        return;
    }
    
    const nextQuestionIndex = currentQuestionIndex + 1;
    let currentQuestions = questions;

    // For timed mode, reshuffle if we run out of unique questions in the current batch
    if (nextQuestionIndex >= questions.length && mode === GameMode.Timed) {
        currentQuestions = shuffleArray(questionPool);
        setQuestions(currentQuestions);
        setCurrentQuestionIndex(0);
    } else {
        setCurrentQuestionIndex(nextQuestionIndex);
    }
    
    const correctCountry = currentQuestions[nextQuestionIndex % currentQuestions.length];
    const otherCountries = questionPool.filter(c => c.code !== correctCountry.code);
    const wrongOptions = shuffleArray(otherCountries).slice(0, 3);
    setOptions(shuffleArray([correctCountry, ...wrongOptions]));

    setSelectedAnswer(null);
    setAnswerStatus(null);
    setAttempts(0);
    setIncorrectAnswers([]);
  }, [currentQuestionIndex, questions, questionPool, onEndQuiz, score, mode]);

  useEffect(() => {
    if (questionPool.length >= 4) {
      const initialQuestions = shuffleArray(questionPool);
      setQuestions(mode === GameMode.Classic ? initialQuestions.slice(0, 10) : initialQuestions);
      setCurrentQuestionIndex(0);
    }
  }, [questionPool, mode]);

  useEffect(() => {
    if (questions.length > 0) {
      const correctCountry = questions[0];
      const otherCountries = questionPool.filter(c => c.code !== correctCountry.code);
      const wrongOptions = shuffleArray(otherCountries).slice(0, 3);
      setOptions(shuffleArray([correctCountry, ...wrongOptions]));
    }
  }, [questions, questionPool]);
  
  useEffect(() => {
    if (mode !== GameMode.Timed || timeLeft === null) return;
    if (timeLeft <= 0) {
      onEndQuiz(score);
      return;
    }
    const timer = setInterval(() => setTimeLeft(t => t! - 1), 1000);
    return () => clearInterval(timer);
  }, [mode, timeLeft, onEndQuiz, score]);

  const handleAnswer = (countryCode: string) => {
    if (answerStatus) return;

    setSelectedAnswer(countryCode);
    const correctCountry = questions[currentQuestionIndex];
    const isCorrect = countryCode === correctCountry.code;

    if (mode === GameMode.Timed) {
      if (isCorrect) {
        setScore(s => s + 1);
        setAnswerStatus('correct');
      } else {
        setAnswerStatus('incorrect');
      }
      setTimeout(() => setupNextQuestion(), 1000);
    } else { // Classic Mode Logic
      if (isCorrect) {
        let points = 0;
        if (attempts === 0) points = 10;
        else if (attempts === 1) points = 5;
        
        setScore(s => s + points);
        setAnswerStatus('correct');
        
        if (attempts === 0) {
            const newStreak = streak + 1;
            setStreak(newStreak);
            if (newStreak > 0 && newStreak % 5 === 0) {
                setScore(s => s + 3);
                setShowStreakBonus(true);
                setTimeout(() => setShowStreakBonus(false), 1500);
            }
        } else {
            setStreak(0);
        }
        
        setTimeout(() => setupNextQuestion(), 1500);
      } else {
        setAnswerStatus('incorrect');
        setIncorrectAnswers(prev => [...prev, countryCode]);
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        setStreak(0);
        
        if (newAttempts >= 2) {
            setTimeout(() => setupNextQuestion(), 1500);
        } else {
          setTimeout(() => {
            setSelectedAnswer(null);
            setAnswerStatus(null);
          }, 800);
        }
      }
    }
  };

  const handleQuit = () => {
    if (window.confirm('Are you sure you want to quit? Your progress will be lost.')) {
        onQuit();
    }
  };
  
  if (questionPool.length < 4) {
    return (
        <div className="text-center p-8 bg-slate-800 rounded-2xl shadow-2xl">
            <h2 className="text-2xl font-bold text-yellow-400 mb-4">Not Enough Flags</h2>
            <p className="text-slate-300 mb-6">There aren't enough flags for your selected difficulty and continent filters. Please try a different selection.</p>
            <button onClick={onQuit} className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400">
                Back to Menu
            </button>
        </div>
    );
  }

  if (questions.length === 0 || options.length === 0) {
    return <div className="text-center text-xl">Loading questions...</div>;
  }

  const currentCountry = questions[currentQuestionIndex];
  const progressPercent = mode === GameMode.Classic ? ((currentQuestionIndex) / 10) * 100 : 0;

  const timerColor = timeLeft !== null && timeLeft <= 10 ? 'text-red-500' : timeLeft !== null && timeLeft <= 30 ? 'text-yellow-400' : 'text-slate-300';


  return (
    <div className="relative flex flex-col h-full items-center justify-between p-4 md:p-8 bg-slate-800 rounded-2xl shadow-2xl w-full mx-auto">
        {answerStatus && (
            <div className={`absolute inset-0 bg-slate-900 bg-opacity-80 flex items-center justify-center z-20 animate-pop`}>
                <h2 className={`text-6xl font-extrabold ${answerStatus === 'correct' ? 'text-green-400' : 'text-red-500'}`}>
                    {answerStatus === 'correct' ? 'Correct!' : 'Incorrect!'}
                </h2>
            </div>
        )}

        <div className="w-full flex justify-between items-center mb-4">
            <div className="text-left" aria-live="polite">
                <p className="text-xl md:text-2xl font-bold text-cyan-400">Score: {score}</p>
                 {mode === GameMode.Classic && streak > 0 && <p className="text-lg text-yellow-400">Streak: {streak}</p>}
            </div>
            {mode === GameMode.Timed && (
                <p className={`text-xl md:text-2xl font-bold ${timeLeft !== null && timeLeft <= 10 ? 'animate-pulse' : ''} ${timerColor}`} aria-live="polite">
                    Time: {timeLeft}
                </p>
            )}
             <button onClick={handleQuit} className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-red-400">
                Quit Game
            </button>
        </div>

        {mode === GameMode.Classic && (
            <div className="w-full bg-slate-700 rounded-full h-2.5 mb-4">
                <div className="bg-cyan-500 h-2.5 rounded-full transition-all duration-300" style={{ width: `${progressPercent}%` }}></div>
            </div>
        )}

        {mode === GameMode.Classic && showStreakBonus && (
             <div className="absolute top-1/4 left-1/2 -translate-x-1/2 bg-yellow-500 text-slate-900 font-bold px-6 py-3 rounded-lg text-xl shadow-lg animate-pop z-10">
                +3 Streak Bonus!
            </div>
        )}

        <div className="flex flex-col items-center w-full">
            <div className="mb-6 md:mb-8 bg-slate-700 p-4 rounded-lg shadow-inner">
                <img
                    src={`https://flagcdn.com/w320/${currentCountry.code.toLowerCase()}.png`}
                    alt="Country Flag"
                    className="w-48 h-auto md:w-80 md:h-auto object-contain rounded-md shadow-2xl"
                />
            </div>
            
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                {options.map(option => {
                    const isSelected = selectedAnswer === option.code;
                    const isCorrect = answerStatus && option.code === currentCountry.code;
                    const isIncorrect = answerStatus === 'incorrect' && isSelected;
                    const isDisabled = incorrectAnswers.includes(option.code) || (answerStatus !== null);
                    
                    const buttonClass = isCorrect
                      ? 'bg-green-600 ring-2 ring-white'
                      : isIncorrect
                      ? 'bg-red-700 animate-shake'
                      : isDisabled
                      ? 'bg-slate-600 opacity-50 cursor-not-allowed'
                      : 'bg-slate-700 hover:bg-slate-600';

                    return (
                        <button
                            key={option.code}
                            onClick={() => handleAnswer(option.code)}
                            disabled={isDisabled}
                            className={`p-4 rounded-lg text-lg font-semibold transition-all duration-200 flex items-center justify-center text-center focus:outline-none focus:ring-2 focus:ring-cyan-400 ${buttonClass}`}
                        >
                            <span className="truncate">{option.name}</span>
                            {isCorrect && isSelected && <CorrectIcon />}
                            {isIncorrect && <IncorrectIcon />}
                        </button>
                    );
                })}
            </div>
        </div>
         <div className="mt-6 text-sm text-slate-400 w-full text-center">
            Question {mode === GameMode.Classic ? `${Math.min(currentQuestionIndex + 1, 10)} of 10` : currentQuestionIndex + 1}
        </div>
    </div>
  );
};

export default QuizScreen;