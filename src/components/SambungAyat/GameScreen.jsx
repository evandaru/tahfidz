import React, { useState, useEffect, useRef } from 'react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { ArrowLeft, CheckCircle2, ChevronRight, Trophy, RotateCcw, Settings } from 'lucide-react';
import quranData from '../../data/quran.json';
import { processStage, getVersesPerStage, calculateNextLevelXP, toArabicNumeral } from '../../utils/gameLogic';
import DraggableWord from './DraggableWord';
import DroppableBlank from './DroppableBlank';
import AudioPlayer from './AudioPlayer';
import SurahSelector from './SurahSelector';
import PlayerProfile from '../PlayerProfile';
import { sounds } from '../../utils/sounds';

export default function GameScreen({ setGameState, user, updateUserProgress, appSettings, setShowSettings }) {
  const [selectedSurah, setSelectedSurah] = useState(() => {
    const lastId = user.lastPlayedSurahId || 114;
    return quranData.surahs.find(s => s.id === lastId) || quranData.surahs[113];
  });
  
  const [currentStageIndex, setCurrentStageIndex] = useState(() => {
    const stat = user.surahStats[user.lastPlayedSurahId || 114];
    return stat?.lastPlayedStageIndex || 0;
  });
  
  const [versesFragments, setVersesFragments] = useState([]);
  const [missingBank, setMissingBank] = useState([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  
  const [previousVerse, setPreviousVerse] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showSurahSelector, setShowSurahSelector] = useState(false);
  const [showStageSelectorModal, setShowStageSelectorModal] = useState(false);
  const [activeAudioId, setActiveAudioId] = useState(null);
  
  const arabicFontFamily = appSettings?.font === 'lpmq' ? 'LPMQ IsepMisbah' : appSettings?.font === 'traditional' ? 'Traditional Arabic' : 'inherit';
  
  // Timer for score calculation
  const [lastActionTime, setLastActionTime] = useState(Date.now());

  // Derive stage level
  const surahStat = user.surahStats[selectedSurah.id] || { lastPlayedStageIndex: 0, stages: {} };
  const stageStat = surahStat.stages[currentStageIndex] || { level: 1, xp: 0 };
  const stageLevel = stageStat.level;
  const stageXp = stageStat.xp;

  // Initialize stage
  useEffect(() => {
    if (selectedSurah) {
      const versesPerStage = getVersesPerStage(stageLevel);
      const startVerseIndex = currentStageIndex * versesPerStage;
      const endVerseIndex = Math.min(startVerseIndex + versesPerStage, selectedSurah.verses.length);
      
      const { versesFragments: vFrags, missingBank: bank } = processStage(selectedSurah, startVerseIndex, endVerseIndex, stageLevel);
      
      setVersesFragments(vFrags);
      setMissingBank(bank);
      setIsSuccess(false);
      setIsInitialized(true);
      setShowModal(false);
      setLastActionTime(Date.now());

      if (startVerseIndex > 0) {
        setPreviousVerse({
          index: startVerseIndex - 1,
          text: selectedSurah.verses[startVerseIndex - 1]
        });
      } else {
        setPreviousVerse(null);
      }
      
      // Save lastPlayedStageIndex immediately on load
      updateUserProgress(selectedSurah.id, currentStageIndex, user.globalLevel, user.globalXp, stageLevel, stageXp);
    }
  }, [selectedSurah, currentStageIndex]); 
  // removed stageLevel from dependency to prevent infinite loops if level updates instantly, 
  // but we ONLY want to regenerate when stage index changes or surah changes

  const handleDragStart = () => {
    sounds.playClick();
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (over && over.data.current) {
      const draggedWord = active.data.current;
      const targetFragment = over.data.current;
      
      if (draggedWord.originalId === targetFragment.id) {
        sounds.playPop(); 
        
        // Calculate dynamic XP based on speed
        const timeTaken = Date.now() - lastActionTime;
        let speedBonus = 0;
        if (timeTaken < 3000) speedBonus = 20;
        else if (timeTaken < 6000) speedBonus = 10;
        
        const dropXp = stageLevel * 2 + 10 + speedBonus;
        
        // Calculate new stats locally, but wait to update state to prevent re-render of fragments mid-drag
        let newStageXp = stageXp + dropXp;
        let newStageLevel = stageLevel;
        if (newStageXp >= calculateNextLevelXP(newStageLevel)) {
          newStageLevel += 1;
          newStageXp -= calculateNextLevelXP(newStageLevel - 1);
          sounds.playSuccess();
        }

        let newGlobalXp = user.globalXp + dropXp;
        let newGlobalLevel = user.globalLevel;
        if (newGlobalXp >= calculateNextLevelXP(newGlobalLevel)) {
          newGlobalLevel += 1;
          newGlobalXp -= calculateNextLevelXP(newGlobalLevel - 1);
        }

        updateUserProgress(selectedSurah.id, currentStageIndex, newGlobalLevel, newGlobalXp, newStageLevel, newStageXp);
        
        setVersesFragments(prev => prev.map(verse => ({
          ...verse,
          fragments: verse.fragments.map(f => {
            if (f.id === targetFragment.id) {
              return { ...f, droppedWord: draggedWord, xpEarned: dropXp };
            }
            return f;
          })
        })));
        
        setMissingBank(prev => prev.filter(w => w.id !== active.id));
        setLastActionTime(Date.now());
      }
    }
  };

  // We need to calculate this dynamically since it can change per level
  const versesPerStage = getVersesPerStage(stageLevel);
  const totalStages = Math.ceil(selectedSurah.verses.length / versesPerStage);

  // Check if stage is complete
  useEffect(() => {
    if (isInitialized && versesFragments.length > 0 && missingBank.length === 0 && !isSuccess) {
      setIsSuccess(true);
      sounds.playSuccess(); 
      
      // Stage completion bonus
      const stageBonusXp = stageLevel * 10 * versesFragments.length;
      
      // Read latest from user to avoid stale closures
      const currentSurahStat = user.surahStats[selectedSurah.id] || { stages: {} };
      const currentStageStat = currentSurahStat.stages[currentStageIndex] || { level: 1, xp: 0 };
      
      let newStageXp = currentStageStat.xp + stageBonusXp;
      let newStageLevel = currentStageStat.level;
      if (newStageXp >= calculateNextLevelXP(newStageLevel)) {
        newStageLevel += 1;
        newStageXp -= calculateNextLevelXP(newStageLevel - 1);
      }

      let newGlobalXp = user.globalXp + stageBonusXp;
      let newGlobalLevel = user.globalLevel;
      if (newGlobalXp >= calculateNextLevelXP(newGlobalLevel)) {
        newGlobalLevel += 1;
        newGlobalXp -= calculateNextLevelXP(newGlobalLevel - 1);
      }

      updateUserProgress(selectedSurah.id, currentStageIndex, newGlobalLevel, newGlobalXp, newStageLevel, newStageXp);
      
      setShowModal(true);
    }
  }, [missingBank, versesFragments, isSuccess, isInitialized]);

  const handleNextStage = () => {
    sounds.playClick();
    if (currentStageIndex < totalStages - 1) {
      setCurrentStageIndex(prev => prev + 1);
    } else {
      setCurrentStageIndex(0); // Restart surah
    }
  };

  const handleRetryStage = () => {
    sounds.playClick();
    // Simply re-trigger the useEffect by setting initialized to false then back to true
    // Wait, setting state won't re-trigger if index hasn't changed unless we force it.
    // Let's just manually call processStage here, or duplicate logic.
    // Actually, setting selectedSurah to itself won't trigger. 
    // We can just toggle a `retryKey` state.
    setRetryKey(prev => prev + 1);
  };
  const [retryKey, setRetryKey] = useState(0);

  // Duplicate effect dependency to allow manual retry
  useEffect(() => {
    if (retryKey > 0) {
      // Re-initialize using LATEST stage level (which might have increased)
      const currentSurahStat = user.surahStats[selectedSurah.id] || { stages: {} };
      const currentStageStat = currentSurahStat.stages[currentStageIndex] || { level: 1, xp: 0 };
      const latestStageLevel = currentStageStat.level;

      const vp = getVersesPerStage(latestStageLevel);
      const startVerseIndex = currentStageIndex * vp;
      const endVerseIndex = Math.min(startVerseIndex + vp, selectedSurah.verses.length);
      
      const { versesFragments: vFrags, missingBank: bank } = processStage(selectedSurah, startVerseIndex, endVerseIndex, latestStageLevel);
      
      setVersesFragments(vFrags);
      setMissingBank(bank);
      setIsSuccess(false);
      setIsInitialized(true);
      setShowModal(false);
      setLastActionTime(Date.now());
    }
  }, [retryKey]);

  return (
    <div className="app-container" style={{ maxWidth: '1200px' }}>
      <div className="game-header">
        <button className="back-btn" onClick={() => {
          sounds.playClick();
          setGameState('MENU');
        }}>
          <ArrowLeft size={24} /> KEMBALI
        </button>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <PlayerProfile level={user.globalLevel} xp={user.globalXp} />
          <button className="btn" style={{ padding: '0.8rem', background: 'white' }} onClick={() => setShowSettings(true)}>
            <Settings size={28} />
          </button>
        </div>
      </div>
      
      <div className="brutal-panel" style={{ padding: '2rem' }}>
        <div className="surah-selector" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '2rem', marginBottom: '2rem' }}>
          <button 
            className="btn btn-primary" 
            style={{ fontSize: '1.5rem', padding: '1rem 2rem' }}
            onClick={() => {
              sounds.playClick();
              setShowSurahSelector(true);
            }}
          >
            PILIH SURAT: {selectedSurah.id}. {selectedSurah.name} ▼
          </button>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button 
              className="btn"
              style={{ fontSize: '1.2rem', fontWeight: '900', color: 'var(--text-color)', background: 'var(--accent-2)', padding: '0.5rem 1.5rem', borderRadius: '50px', border: '4px solid var(--border-color)', boxShadow: '4px 4px 0px var(--border-color)' }}
              onClick={() => { sounds.playClick(); setShowStageSelectorModal(true); }}
            >
              STAGE {currentStageIndex + 1} / {totalStages} ▼
            </button>
            <div style={{ fontSize: '1.2rem', fontWeight: '900', color: 'white', background: 'var(--accent-1)', padding: '0.5rem 1.5rem', borderRadius: '50px', border: '4px solid var(--border-color)', boxShadow: '4px 4px 0px var(--border-color)' }}>
              LEVEL {stageLevel}
            </div>
          </div>
        </div>

        <DndContext collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', fontFamily: arabicFontFamily }}>
            
            <div style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>
              
              {previousVerse && (
                <div className="verse-container" style={{ marginBottom: 0, padding: '1.5rem', background: 'var(--hover-color)', borderStyle: 'dashed' }}>
                  <div style={{ width: '100%', fontSize: '0.9rem', fontWeight: 'bold', color: 'gray', marginBottom: '0.5rem', textTransform: 'uppercase', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Ayat Sebelumnya (Petunjuk):</span>
                  </div>

                  <span className="word-fragment" style={{ background: 'transparent', boxShadow: 'none', cursor: 'default', padding: '0.25rem 0.5rem', border: 'none', color: 'gray', fontFamily: arabicFontFamily }}>
                    {previousVerse.text}
                  </span>
                  <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '3rem', height: '3rem', padding: '0 0.5rem', alignSelf: 'center' }}>
                    <span style={{ position: 'absolute', fontSize: '3rem', color: 'gray', opacity: 0.8, fontWeight: '400', lineHeight: 1, fontFamily: 'inherit' }}>
                      ۝
                    </span>
                    <span style={{ position: 'absolute', fontSize: '1.2rem', color: 'gray', fontWeight: '900', marginTop: '0.1rem', fontFamily: 'inherit' }}>
                      {toArabicNumeral(previousVerse.index + 1)}
                    </span>
                  </span>
                  {appSettings.qari && appSettings.qari !== 'none' && (
                    <div style={{ flexBasis: '100%', display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                      <AudioPlayer surahId={selectedSurah.id} verseNumber={previousVerse.index + 1} qari={appSettings.qari} activeAudioId={activeAudioId} setActiveAudioId={setActiveAudioId} />
                    </div>
                  )}
                </div>
              )}

              {versesFragments.map((verseData) => (
                <div key={`verse-${verseData.verseIndex}`} className="verse-container" style={{ marginBottom: 0, padding: '1.5rem' }}>

                  {verseData.fragments.map(fragment => (
                    fragment.isHidden ? (
                      <DroppableBlank key={fragment.id} id={fragment.id} fragment={fragment} />
                    ) : (
                      <span key={fragment.id} className="word-fragment" style={{ background: 'transparent', boxShadow: 'none', cursor: 'default', padding: '0.25rem 0.5rem', border: 'none', fontFamily: arabicFontFamily }}>
                        {fragment.text}
                      </span>
                    )
                  ))}
                  <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '3rem', height: '3rem', padding: '0 0.5rem', alignSelf: 'center' }}>
                    <span style={{ position: 'absolute', fontSize: '3rem', color: 'var(--text-color)', opacity: 0.8, fontWeight: '400', lineHeight: 1, fontFamily: 'inherit' }}>
                      ۝
                    </span>
                    <span style={{ position: 'absolute', fontSize: '1.2rem', color: 'var(--text-color)', fontWeight: '900', marginTop: '0.1rem', fontFamily: 'inherit' }}>
                      {toArabicNumeral(verseData.verseIndex + 1)}
                    </span>
                  </span>
                  {appSettings.qari && appSettings.qari !== 'none' && (
                    <div style={{ flexBasis: '100%', display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                      <AudioPlayer surahId={selectedSurah.id} verseNumber={verseData.verseIndex + 1} qari={appSettings.qari} activeAudioId={activeAudioId} setActiveAudioId={setActiveAudioId} />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div style={{ width: '400px', flexShrink: 0, position: 'sticky', top: '2rem' }}>
              <div style={{ background: 'var(--hover-color)', padding: '2rem', borderRadius: '16px', border: '4px solid var(--border-color)', boxShadow: '8px 8px 0px var(--border-color)' }}>
                <h3 style={{ textAlign: 'center', marginBottom: '1.5rem', fontSize: '1.8rem', fontWeight: '900' }}>PILIHAN KATA</h3>
                <div style={{ minHeight: '200px' }}>
                  <div className="word-bank" style={{ fontFamily: arabicFontFamily }}>
                    {missingBank.map(word => (
                      <DraggableWord key={word.id} word={word} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
          </div>
        </DndContext>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <Trophy size={80} color="var(--accent-2)" style={{ margin: '0 auto', marginBottom: '1rem', filter: 'drop-shadow(4px 4px 0px var(--border-color))' }} />
            <h2 className="modal-title">MASYA ALLAH!</h2>
            <p style={{ fontSize: '1.5rem', marginBottom: '2rem' }}>
              {currentStageIndex < totalStages - 1 ? 'Hebat! Kamu berhasil menyelesaikan stage ini.' : 'Luar biasa! Kamu telah menyelesaikan seluruh surat!'}
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
              <button 
                className="btn btn-primary" 
                style={{ padding: '1rem 2rem', fontSize: '1.5rem', width: '100%', justifyContent: 'center' }}
                onClick={handleNextStage}
              >
                {currentStageIndex < totalStages - 1 ? (
                  <>LANJUT STAGE {currentStageIndex + 2} <ChevronRight size={28} /></>
                ) : (
                  'MAIN LAGI DARI AWAL SURAT'
                )}
              </button>
              
              <button 
                className="btn" 
                style={{ padding: '1rem 2rem', fontSize: '1.5rem', width: '100%', justifyContent: 'center', background: 'var(--hover-color)' }}
                onClick={handleRetryStage}
              >
                <RotateCcw size={28} style={{ marginRight: '0.5rem' }} /> ULANGI STAGE INI (Lebih Sulit)
              </button>
            </div>
          </div>
        </div>
      )}

      {showSurahSelector && (
        <SurahSelector
          user={user}
          currentSurah={selectedSurah}
          onSelectSurah={(surah) => {
            setSelectedSurah(surah);
            const lastStage = user.surahStats[surah.id]?.lastPlayedStageIndex || 0;
            setCurrentStageIndex(lastStage);
            setShowSurahSelector(false);
          }}
          onClose={() => setShowSurahSelector(false)}
        />
      )}

      {showStageSelectorModal && (
        <div className="modal-overlay" style={{ zIndex: 1000 }}>
          <div className="modal-content" style={{ padding: '2rem', width: '600px', maxWidth: '95vw' }}>
            <h2 className="modal-title" style={{ fontSize: '2rem', marginBottom: '1.5rem', textAlign: 'center' }}>PILIH STAGE</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '1rem', maxHeight: '60vh', overflowY: 'auto', padding: '1rem' }}>
              {Array.from({ length: totalStages }).map((_, i) => (
                <button 
                  key={i}
                  className={`btn ${currentStageIndex === i ? 'btn-primary' : ''}`}
                  style={{ padding: '1rem', fontSize: '1.5rem', fontWeight: '900', display: 'flex', justifyContent: 'center', alignItems: 'center', background: currentStageIndex === i ? 'var(--primary-color)' : 'white' }}
                  onClick={() => {
                    sounds.playClick();
                    setCurrentStageIndex(i);
                    setShowStageSelectorModal(false);
                  }}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button className="btn" style={{ width: '100%', padding: '1rem', marginTop: '1rem', fontSize: '1.2rem', justifyContent: 'center' }} onClick={() => { sounds.playClick(); setShowStageSelectorModal(false); }}>BATAL</button>
          </div>
        </div>
      )}
    </div>
  );
}
