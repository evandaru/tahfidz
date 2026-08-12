import React from 'react';
import { X } from 'lucide-react';
import { sounds } from '../utils/sounds';

export default function SettingsModal({ appSettings, setAppSettings, onClose }) {
  
  const handleFontChange = (fontFamilyId) => {
    sounds.playClick();
    setAppSettings(prev => ({ ...prev, font: fontFamilyId }));
  };

  const handleQariChange = (qariId) => {
    sounds.playClick();
    setAppSettings(prev => ({ ...prev, qari: qariId }));
  };

  const fonts = [
    { id: 'default', name: 'Bawaan Sistem', fontFamily: 'inherit' },
    { id: 'lpmq', name: 'LPMQ Isep Misbah (Kemenag)', fontFamily: 'LPMQ IsepMisbah' },
    { id: 'traditional', name: 'Traditional Arabic', fontFamily: 'Traditional Arabic' }
  ];

  const qaris = [
    { id: 'none', name: 'Nonaktif (Sembunyikan Tombol Audio)' },
    { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy' },
    { id: 'ar.abdulbasitmurattal', name: 'Abdul Basit (Murattal)' },
    { id: 'ar.sudais', name: 'Abdurrahmaan As-Sudais' }
  ];

  return (
    <div className="modal-overlay" style={{ zIndex: 1000 }}>
      <div className="modal-content" style={{ padding: '2rem', width: '600px', maxWidth: '95vw', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: '900', margin: 0 }}>PENGATURAN</h2>
          <button className="btn" style={{ padding: '0.5rem' }} onClick={() => { sounds.playClick(); onClose(); }}>
            <X size={24} />
          </button>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.5rem', fontWeight: '900', marginBottom: '1rem', textTransform: 'uppercase' }}>Pilih Gaya Huruf (Khat)</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {fonts.map(f => (
              <label 
                key={f.id} 
                className={`btn ${appSettings.font === f.id ? 'btn-primary' : ''}`}
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  padding: '1rem 1.5rem',
                  gap: '1rem',
                  textAlign: 'left',
                  background: appSettings.font === f.id ? 'var(--primary-color)' : 'white',
                  cursor: 'pointer'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <input 
                    type="radio" 
                    name="font" 
                    value={f.id} 
                    checked={appSettings.font === f.id} 
                    onChange={() => handleFontChange(f.id)} 
                    style={{ transform: 'scale(1.5)' }}
                  />
                  <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{f.name}</span>
                </div>
                
                <div style={{ 
                  fontSize: '2.5rem', 
                  textAlign: 'right', 
                  padding: '1rem', 
                  background: 'rgba(255,255,255,0.5)', 
                  borderRadius: '12px',
                  fontFamily: f.fontFamily,
                  color: 'black'
                }}>
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ
                </div>
              </label>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.5rem', fontWeight: '900', marginBottom: '1rem', textTransform: 'uppercase' }}>Audio Bantuan (Qari)</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {qaris.map(q => (
              <label 
                key={q.id} 
                className={`btn ${appSettings.qari === q.id ? 'btn-primary' : ''}`}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  padding: '1rem 1.5rem',
                  gap: '1rem',
                  textAlign: 'left',
                  background: appSettings.qari === q.id ? 'var(--primary-color)' : 'white',
                  cursor: 'pointer'
                }}
              >
                <input 
                  type="radio" 
                  name="qari" 
                  value={q.id} 
                  checked={appSettings.qari === q.id} 
                  onChange={() => handleQariChange(q.id)} 
                  style={{ transform: 'scale(1.5)' }}
                />
                <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{q.name}</span>
              </label>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
