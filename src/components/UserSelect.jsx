import React, { useState } from 'react';
import { UserPlus, User, Play } from 'lucide-react';
import { sounds } from '../utils/sounds';

export default function UserSelect({ users, onSelectUser, onCreateUser }) {
  const [newUserName, setNewUserName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = (e) => {
    e.preventDefault();
    if (newUserName.trim()) {
      sounds.playClick();
      onCreateUser(newUserName.trim());
      setNewUserName('');
      setIsCreating(false);
    }
  };

  return (
    <div className="app-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '4rem', marginBottom: '2rem', textAlign: 'center' }}>SIAPA KAMU?</h1>
      
      <div className="brutal-panel" style={{ padding: '3rem', width: '100%', maxWidth: '600px' }}>
        
        {!isCreating ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem', maxHeight: '400px', overflowY: 'auto' }}>
              {users.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'gray', padding: '2rem', border: '4px dashed var(--border-color)', borderRadius: '16px', fontWeight: 'bold' }}>
                  Belum ada pemain. Ayo buat profil baru!
                </div>
              ) : (
                users.map(user => (
                  <button 
                    key={user.id} 
                    className="btn" 
                    style={{ background: 'var(--hover-color)', justifyContent: 'space-between', padding: '1rem 2rem', fontSize: '1.5rem' }}
                    onClick={() => {
                      sounds.playClick();
                      onSelectUser(user.id);
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <User size={32} /> {user.name}
                    </div>
                    <div style={{ fontSize: '1.2rem', color: 'var(--accent-1)' }}>
                      Level {user.globalLevel}
                    </div>
                  </button>
                ))
              )}
            </div>

            <button 
              className="btn btn-primary" 
              style={{ width: '100%', justifyContent: 'center', padding: '1.2rem' }}
              onClick={() => {
                sounds.playClick();
                setIsCreating(true);
              }}
            >
              <UserPlus size={28} /> BUAT PEMAIN BARU
            </button>
          </>
        ) : (
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h2 style={{ fontSize: '2rem', textAlign: 'center' }}>NAMA PEMAIN</h2>
            <input 
              type="text" 
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Ketik nama kamu..."
              style={{ 
                padding: '1.5rem', 
                fontSize: '1.5rem', 
                border: '4px solid var(--border-color)', 
                borderRadius: '16px',
                outline: 'none',
                fontFamily: 'inherit',
                fontWeight: '900',
                boxShadow: 'inset 4px 4px 0px rgba(0,0,0,0.1)'
              }}
              autoFocus
            />
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button 
                type="button"
                className="btn" 
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={() => {
                  sounds.playClick();
                  setIsCreating(false);
                }}
              >
                BATAL
              </button>
              <button 
                type="submit"
                className="btn btn-primary" 
                style={{ flex: 2, justifyContent: 'center' }}
                disabled={!newUserName.trim()}
              >
                <Play size={24} /> SIMPAN
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
