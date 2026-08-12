import React, { useState, useRef, useEffect } from 'react';
import { Play, Square, Loader2 } from 'lucide-react';
import { sounds } from '../../utils/sounds';

export default function AudioPlayer({ surahId, verseNumber, qari, activeAudioId, setActiveAudioId }) {
  const audioId = `${surahId}-${verseNumber}`;
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    // Stop audio if component unmounts or qari changes
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setAudioUrl(null);
  }, [qari, surahId, verseNumber]);

  useEffect(() => {
    if (activeAudioId !== audioId && isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsPlaying(false);
    }
  }, [activeAudioId, audioId, isPlaying]);

  const togglePlay = async () => {
    sounds.playClick();
    
    if (isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      setIsPlaying(false);
      if (setActiveAudioId) setActiveAudioId(null);
      return;
    }

    if (setActiveAudioId) setActiveAudioId(audioId);

    if (audioUrl) {
      playAudio(audioUrl);
      return;
    }

    try {
      setIsLoading(true);
      const res = await fetch(`https://api.alquran.cloud/v1/ayah/${surahId}:${verseNumber}/${qari}`);
      const data = await res.json();
      if (data && data.data && data.data.audio) {
        setAudioUrl(data.data.audio);
        playAudio(data.data.audio);
      } else {
        console.error("Audio URL not found in API response");
        setIsLoading(false);
      }
    } catch (e) {
      console.error("Error fetching audio", e);
      setIsLoading(false);
    }
  };

  const playAudio = (url) => {
    if (!audioRef.current || audioRef.current.src !== url) {
      audioRef.current = new Audio(url);
      audioRef.current.onended = () => setIsPlaying(false);
      audioRef.current.onerror = () => {
        setIsPlaying(false);
        setIsLoading(false);
      };
    }
    
    audioRef.current.play().then(() => {
      setIsPlaying(true);
      setIsLoading(false);
      if (setActiveAudioId) setActiveAudioId(audioId);
    }).catch(e => {
      console.error("Error playing audio", e);
      setIsPlaying(false);
      setIsLoading(false);
    });
  };

  return (
    <button 
      className="btn"
      style={{ 
        padding: '0', 
        borderRadius: '50%', 
        width: '3.5rem', 
        height: '3.5rem', 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        background: isPlaying ? 'var(--accent-2)' : 'var(--bg-color)',
        color: isPlaying ? 'white' : 'var(--text-color)',
        border: '4px solid var(--border-color)',
        boxShadow: '4px 4px 0px var(--border-color)',
        flexShrink: 0,
        marginRight: '1rem', // Space before the verse text starts
        alignSelf: 'center'
      }}
      onClick={togglePlay}
      disabled={isLoading}
      title="Putar Audio Ayat"
    >
      {isLoading ? (
        <Loader2 className="animate-spin" size={24} />
      ) : isPlaying ? (
        <Square size={20} fill="currentColor" />
      ) : (
        <Play size={24} fill="currentColor" style={{ marginLeft: '4px' }} />
      )}
    </button>
  );
}
