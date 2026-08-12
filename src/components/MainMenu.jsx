import React from 'react';
import PlayerProfile from './PlayerProfile';
import { Play, Lock, Sparkles } from 'lucide-react';
import { sounds } from '../utils/sounds';

export default function MainMenu({ setGameState, user }) {
  const handleStartGame = () => {
    sounds.playClick();
    setGameState('SAMBUNG_AYAT');
  };

  return (
    <div className="app-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h1>Tahfidz Brutal</h1>
        <button className="btn" onClick={() => { sounds.playClick(); setGameState('USER_SELECT'); }}>GANTI PEMAIN</button>
      </div>
      <div style={{ fontSize: '1.5rem', fontWeight: '900', marginBottom: '1rem' }}>Halo, {user.name}!</div>
      <PlayerProfile level={user.globalLevel} xp={user.globalXp} />
      
      <div className="brutal-panel" style={{ padding: '3rem', textAlign: 'center' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', fontSize: '2.5rem' }}>
          <Sparkles color="var(--primary-color)" size={32} />
          Pilih Mode
          <Sparkles color="var(--primary-color)" size={32} />
        </h2>
        
        <div className="menu-grid">
          <div 
            className="menu-item active"
            onClick={handleStartGame}
          >
            <div className="title">1. Sambung Ayat</div>
            <div className="desc">Tarik dan letakkan potongan kata untuk melengkapi ayat!</div>
            <button className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
              <Play size={24} /> Mulai Main
            </button>
          </div>
          
          <div className="menu-item disabled">
            <div className="badge">Terkunci</div>
            <div className="title">2. Susun Ayat</div>
            <div className="desc">Susun kata acak menjadi satu ayat utuh.</div>
            <button className="btn btn-disabled" style={{ marginTop: '1.5rem' }} disabled>
              <Lock size={24} /> Coming Soon
            </button>
          </div>
          
          <div className="menu-item disabled">
            <div className="badge">Terkunci</div>
            <div className="title">3. Tebak Surat</div>
            <div className="desc">Tebak nama surat dari potongan ayat yang muncul.</div>
            <button className="btn btn-disabled" style={{ marginTop: '1.5rem' }} disabled>
              <Lock size={24} /> Coming Soon
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
