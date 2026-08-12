import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import quranData from '../../data/quran.json';
import { calculateNextLevelXP } from '../../utils/gameLogic';
import { sounds } from '../../utils/sounds';

export default function SurahSelector({ user, currentSurah, onSelectSurah, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSurahs = quranData.surahs.filter(s => {
    const q = searchQuery.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.id.toString() === q;
  });

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ padding: '2rem', width: '800px', maxWidth: '95vw', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '900', margin: 0 }}>PILIH SURAT</h2>
          <button className="btn" style={{ padding: '0.5rem' }} onClick={() => { sounds.playClick(); onClose(); }}>
            <X size={24} />
          </button>
        </div>

        <div style={{ position: 'relative', marginBottom: '1.5rem' }}>
          <Search size={24} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'gray' }} />
          <input 
            type="text" 
            placeholder="Cari nama atau nomor surat..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '1rem 1rem 1rem 3.5rem', 
              fontSize: '1.2rem', 
              border: '4px solid var(--border-color)', 
              borderRadius: '16px',
              fontWeight: '900',
              outline: 'none',
              boxShadow: 'inset 4px 4px 0px rgba(0,0,0,0.05)'
            }}
            autoFocus
          />
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.8rem', paddingRight: '0.5rem' }}>
          {filteredSurahs.map(surah => {
            const surahStats = user.surahStats[surah.id] || { lastPlayedStageIndex: 0, stages: {} };
            const lastStage = surahStats.lastPlayedStageIndex || 0;
            const stats = surahStats.stages[lastStage] || { level: 1, xp: 0 };
            
            const nextLevelXP = calculateNextLevelXP(stats.level);
            const progressPercent = Math.min(100, (stats.xp / nextLevelXP) * 100);
            
            const isSelected = currentSurah.id === surah.id;

            return (
              <button 
                key={surah.id}
                className={`btn ${isSelected ? 'btn-primary' : ''}`}
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  padding: '1rem 1.5rem',
                  gap: '0.5rem',
                  textAlign: 'left',
                  background: isSelected ? 'var(--primary-color)' : 'white'
                }}
                onClick={() => {
                  sounds.playClick();
                  onSelectSurah(surah);
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.4rem', fontWeight: '900' }}>{surah.id}. {surah.name}</span>
                  <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Stg {lastStage + 1} (Lv. {stats.level})</span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div className="progress-container" style={{ flex: 1, height: '12px', background: isSelected ? 'rgba(0,0,0,0.2)' : '#eee' }}>
                    <div className="progress-bar" style={{ width: `${progressPercent}%`, background: isSelected ? 'white' : 'var(--accent-1)' }}></div>
                  </div>
                  <span style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>{stats.xp} / {nextLevelXP} XP</span>
                </div>
              </button>
            )
          })}
          
          {filteredSurahs.length === 0 && (
            <div style={{ textAlign: 'center', color: 'gray', padding: '2rem', fontWeight: 'bold' }}>
              Surat tidak ditemukan.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
