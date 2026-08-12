import React from 'react';
import { useDraggable } from '@dnd-kit/core';

export default function DraggableWord({ word }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: word.id,
    data: word
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 10,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`word-fragment ${isDragging ? 'dragging' : ''}`}
    >
      {word.text}
    </div>
  );
}
