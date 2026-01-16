import React, { useState, useEffect } from 'react';
import RoleSelector from './components/RoleSelector';
import ChatInterface from './components/ChatInterface';
import PathwayVisualizer from './components/PathwayVisualizer';
import { UserProfile, PathwayData } from './types';
import { initializeGemini, startChat } from './services/geminiService';
import { X } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [currentPathway, setCurrentPathway] = useState<PathwayData | null>(null);
  const [isPathwayVisible, setIsPathwayVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      initializeGemini();
    } catch (e) {
      setError("Missing API_KEY. Please set REACT_APP_API_KEY or verify environment.");
    }
  }, []);

  const handleUserComplete = async (profile: UserProfile) => {
    setUser(profile);
    try {
      await startChat(profile.role, profile.name);
    } catch (e) {
      console.error("Failed to start chat session", e);
    }
  };

  const handlePathwayGenerated = (data: PathwayData) => {
    setCurrentPathway(data);
    setIsPathwayVisible(true);
  };

  const handleReset = () => {
    setUser(null);
    setCurrentPathway(null);
    setIsPathwayVisible(false);
  };

  if (!user) {
    return (
      <div className="h-full">
        {error && <div className="absolute top-0 w-full bg-red-500 text-white p-2 text-center text-sm">{error}</div>}
        <RoleSelector onComplete={handleUserComplete} />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 relative">
      {/* Main Chat Area - Shrinks when visualizer is open on large screens */}
      <div className={`flex-1 flex flex-col h-full transition-all duration-300 ease-in-out ${isPathwayVisible ? 'w-full md:w-1/2 lg:w-2/3' : 'w-full'}`}>
        <ChatInterface 
          user={user} 
          onPathwayGenerated={handlePathwayGenerated} 
          onReset={handleReset}
        />
      </div>

      {/* Pathway Visualizer - Slide over on mobile, split screen on desktop */}
      <div className={`fixed inset-0 z-20 md:static md:z-auto bg-white transition-all duration-300 ease-in-out shadow-2xl md:shadow-none ${
        isPathwayVisible 
          ? 'translate-x-0 md:w-1/2 lg:w-1/3 border-l border-slate-200' 
          : 'translate-x-full md:w-0 md:overflow-hidden'
      }`}>
        {currentPathway && (
          <div className="h-full flex flex-col relative">
            {/* Mobile Close Button */}
            <button 
                onClick={() => setIsPathwayVisible(false)}
                className="absolute top-4 right-4 z-30 p-2 bg-slate-100 rounded-full md:hidden"
            >
                <X className="w-5 h-5 text-slate-600" />
            </button>
            
            {/* Desktop Toggle Button (Only visible if panel is open) */}
            <button 
                onClick={() => setIsPathwayVisible(false)}
                className="hidden md:flex absolute top-4 right-4 z-30 p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                title="Close Panel"
            >
                <X className="w-5 h-5" />
            </button>

            <PathwayVisualizer data={currentPathway} />
          </div>
        )}
      </div>
      
      {/* Overlay for mobile when visualizer is open */}
      {isPathwayVisible && (
        <div 
            className="absolute inset-0 bg-black/20 backdrop-blur-sm z-10 md:hidden"
            onClick={() => setIsPathwayVisible(false)}
        />
      )}
    </div>
  );
};

export default App;