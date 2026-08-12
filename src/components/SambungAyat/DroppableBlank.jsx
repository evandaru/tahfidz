import React, { useState, useEffect } from 'react';
import { useDroppable } from '@dnd-kit/core';

export default function DroppableBlank({ id, fragment }) {
  const { isOver, setNodeRef } = useDroppable({
    id: id,
    data: fragment
  });
  
  const [showScore, setShowScore] = useState(false);

  useEffect(() => {
    if (fragment.droppedWord) {
      setShowScore(true);
      const t = setTimeout(() => setShowScore(false), 1000);
      return () => clearTimeout(t);
    }
  }, [fragment.droppedWord]);

  // If a word has been dropped into this blank
  if (fragment.droppedWord) {
    return (
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <div className="word-fragment" style={{ cursor: 'default', background: 'var(--accent-2)', color: 'white', border: '4px solid var(--border-color)', boxShadow: '4px 4px 0px var(--border-color)' }}>
          {fragment.droppedWord.text}
        </div>
        {showScore && (
          <div className="floating-score">+{fragment.droppedWord.xpEarned} XP!</div>
        )}
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      className={`droppable-blank ${isOver ? 'over' : ''}`}
    >
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
    </div>
  );
}
