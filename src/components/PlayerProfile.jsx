import React, { useState, useEffect } from 'react';
import { Trophy, Star } from 'lucide-react';

export default function PlayerProfile({ level, xp }) {
  const [isBouncing, setIsBouncing] = useState(false);

  useEffect(() => {
    if (xp > 0) {
      setIsBouncing(true);
      const t = setTimeout(() => setIsBouncing(false), 400);
      return () => clearTimeout(t);
    }
  }, [xp]);

  const nextLevelXP = level * 100;
  const progressPercent = Math.min(100, (xp / nextLevelXP) * 100);

  return (
    <div className="profile-bar">
      <div className={`profile-stats ${isBouncing ? 'pulse-anim' : ''}`}>
        <div className="stat-item">
          <span className="stat-label">Level</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Trophy size={28} color="var(--accent-1)" style={{ filter: 'drop-shadow(2px 2px 0px var(--border-color))' }} />
            <span className="stat-value">{level}</span>
          </div>
        </div>
        
        <div className="stat-item">
          <span className="stat-label">XP</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Star size={28} color="var(--secondary-color)" style={{ filter: 'drop-shadow(2px 2px 0px var(--border-color))' }} />
            <span className="stat-value">{xp} / {nextLevelXP}</span>
          </div>
          <div className="progress-container">
            <div className="progress-bar" style={{ width: `${progressPercent}%` }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
