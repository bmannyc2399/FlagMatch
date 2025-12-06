
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { COUNTRIES } from '../data/countries';
import { Country } from '../types';

interface LearningModeScreenProps {
  onBack: () => void;
}

const LearningModeScreen: React.FC<LearningModeScreenProps> = ({ onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  const sortedCountries = useMemo(() => 
    [...COUNTRIES].sort((a, b) => a.name.localeCompare(b.name)), 
  []);

  const filteredCountries = useMemo(() =>
    sortedCountries.filter(country =>
      country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      country.capital.toLowerCase().includes(searchTerm.toLowerCase()) ||
      country.continent.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [searchTerm, sortedCountries]
  );

  useEffect(() => {
    const container = scrollContainerRef.current;
    const handleScroll = () => {
      if (container) {
        setShowScrollTop(container.scrollTop > 200);
      }
    };
    container?.addEventListener('scroll', handleScroll);
    return () => container?.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };


  return (
    <div className="relative w-full max-w-4xl mx-auto p-4 bg-slate-800 rounded-2xl shadow-2xl animate-pop">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl md:text-4xl font-bold text-cyan-400">Learning Mode</h1>
        <button onClick={onBack} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400">
          Back to Menu
        </button>
      </div>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by country, capital, or continent..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-4 py-3 bg-slate-700 text-white rounded-lg border-2 border-slate-600 focus:border-cyan-500 focus:outline-none transition-colors"
        />
      </div>

      <div ref={scrollContainerRef} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-h-[65vh] overflow-y-auto pr-2">
        {filteredCountries.map(country => (
          <CountryCard key={country.code} country={country} />
        ))}
        {filteredCountries.length === 0 && (
          <p className="col-span-full text-center text-slate-400 py-8">No countries found.</p>
        )}
      </div>

      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="absolute bottom-6 right-6 bg-cyan-500 hover:bg-cyan-400 text-white rounded-full p-3 shadow-lg transition-opacity duration-300 animate-pop focus:outline-none focus:ring-2 focus:ring-cyan-300"
          aria-label="Scroll to top"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
        </button>
      )}
    </div>
  );
};

const CountryCard: React.FC<{ country: Country }> = ({ country }) => {
  return (
    <div className="bg-slate-700 rounded-lg p-4 flex flex-col items-center text-center shadow-md hover:shadow-lg hover:shadow-cyan-500/20 hover:-translate-y-1 transition-all duration-200">
      <img
        src={`https://flagcdn.com/w160/${country.code.toLowerCase()}.png`}
        alt={`${country.name} flag`}
        className="w-24 h-auto object-contain rounded-md mb-3 shadow-lg bg-slate-800"
        loading="lazy"
      />
      <h3 className="text-lg font-bold text-white">{country.name}</h3>
      <p className="text-sm text-slate-300">{country.capital}</p>
      <p className="text-xs text-slate-400 mt-1">{country.continent}</p>
    </div>
  );
};

export default LearningModeScreen;