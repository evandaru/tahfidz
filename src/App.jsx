import React, { useState, useEffect } from 'react';
import MainMenu from './components/MainMenu';
import GameScreen from './components/SambungAyat/GameScreen';
import UserSelect from './components/UserSelect';
import SettingsModal from './components/SettingsModal';
import './index.css';

function App() {
  const [gameState, setGameState] = useState(() => {
    return localStorage.getItem('tahfidz_gameState') || 'USER_SELECT';
  });
  
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('tahfidz_users');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map(u => {
        const newSurahStats = {};
        for (const [surahId, stat] of Object.entries(u.surahStats || {})) {
          if (stat.stages) {
            newSurahStats[surahId] = stat;
          } else {
            newSurahStats[surahId] = {
              lastPlayedStageIndex: 0,
              stages: {
                "0": { level: stat.level || 1, xp: stat.xp || 0 }
              }
            };
          }
        }
        return { ...u, surahStats: newSurahStats };
      });
    }
    return [];
  });
  
  const [activeUserId, setActiveUserId] = useState(() => {
    return localStorage.getItem('tahfidz_activeUserId') || null;
  });

  const [appSettings, setAppSettings] = useState(() => {
    const saved = localStorage.getItem('tahfidz_appSettings');
    return saved !== null ? JSON.parse(saved) : { font: 'default', qari: 'ar.alafasy' };
  });

  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    localStorage.setItem('tahfidz_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('tahfidz_gameState', gameState);
  }, [gameState]);

  useEffect(() => {
    localStorage.setItem('tahfidz_appSettings', JSON.stringify(appSettings));
  }, [appSettings]);

  useEffect(() => {
    if (activeUserId) {
      localStorage.setItem('tahfidz_activeUserId', activeUserId);
    } else {
      localStorage.removeItem('tahfidz_activeUserId');
    }
  }, [activeUserId]);

  const handleCreateUser = (name) => {
    const newUser = {
      id: Date.now().toString(),
      name: name,
      globalLevel: 1,
      globalXp: 0,
      lastPlayedSurahId: 114,
      surahStats: {} 
    };
    setUsers(prev => [...prev, newUser]);
    setActiveUserId(newUser.id);
    setGameState('MENU');
  };

  const handleSelectUser = (id) => {
    setActiveUserId(id);
    setGameState('MENU');
  };

  const updateUserProgress = (surahId, stageIndex, newGlobalLevel, newGlobalXp, newStageLevel, newStageXp) => {
    setUsers(prev => prev.map(u => {
      if (u.id === activeUserId) {
        const currentSurahStat = u.surahStats[surahId] || { lastPlayedStageIndex: 0, stages: {} };
        return {
          ...u,
          lastPlayedSurahId: surahId,
          globalLevel: newGlobalLevel,
          globalXp: newGlobalXp,
          surahStats: {
            ...u.surahStats,
            [surahId]: {
              ...currentSurahStat,
              lastPlayedStageIndex: stageIndex,
              stages: {
                ...currentSurahStat.stages,
                [stageIndex]: { level: newStageLevel, xp: newStageXp }
              }
            }
          }
        };
      }
      return u;
    }));
  };

  const activeUser = users.find(u => u.id === activeUserId);

  return (
    <>
      {gameState === 'USER_SELECT' && (
        <UserSelect 
          users={users} 
          onSelectUser={handleSelectUser} 
          onCreateUser={handleCreateUser} 
        />
      )}

      {gameState === 'MENU' && activeUser && (
        <MainMenu 
          setGameState={setGameState} 
          user={activeUser}
          setShowSettings={setShowSettings}
        />
      )}
      
      {gameState === 'SAMBUNG_AYAT' && activeUser && (
        <GameScreen 
          setGameState={setGameState}
          user={activeUser}
          updateUserProgress={updateUserProgress}
          appSettings={appSettings}
          setShowSettings={setShowSettings}
        />
      )}

      {showSettings && (
        <SettingsModal 
          appSettings={appSettings} 
          setAppSettings={setAppSettings} 
          onClose={() => setShowSettings(false)} 
        />
      )}
    </>
  );
}

export default App;
