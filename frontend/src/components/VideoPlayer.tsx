import { useRef, useEffect, useState, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize } from 'lucide-react';
import { type Ad, type Video } from '../backend';
import { useAdPlayback } from '../hooks/useAdPlayback';
import AdOverlay from './AdOverlay';

interface VideoPlayerProps {
  video: Video;
  ads: Ad[];
}

export default function VideoPlayer({ video, ads }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
    phase,
    currentAd,
    startPlayback,
    onAdComplete,
    onAdSkip,
    onVideoTimeUpdate,
    onVideoEnded,
  } = useAdPlayback({ ads });

  // Start playback sequence on mount
  useEffect(() => {
    startPlayback();
  }, [startPlayback]);

  // Pause/resume main video based on phase
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;

    if (phase === 'main_video') {
      vid.play().then(() => setIsPlaying(true)).catch(() => {});
    } else if (phase === 'pre_roll' || phase === 'mid_roll' || phase === 'post_roll') {
      vid.pause();
      setIsPlaying(false);
    }
  }, [phase]);

  const handlePlayPause = useCallback(() => {
    const vid = videoRef.current;
    if (!vid || phase !== 'main_video') return;
    if (vid.paused) {
      vid.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  }, [phase]);

  const handleMute = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  }, []);

  const handleTimeUpdate = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    setCurrentTime(vid.currentTime);
    onVideoTimeUpdate(vid.currentTime);
  }, [onVideoTimeUpdate]);

  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const vid = videoRef.current;
      if (!vid || phase !== 'main_video') return;
      vid.currentTime = Number(e.target.value);
    },
    [phase]
  );

  const handleFullscreen = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      container.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  }, [isPlaying]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const videoUrl = video.video.getDirectURL();
  const isYouTube = videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be');
  const isVimeo = videoUrl.includes('vimeo.com');
  const isEmbed = isYouTube || isVimeo;

  const getEmbedUrl = () => {
    if (isYouTube) {
      const match = videoUrl.match(/(?:v=|youtu\.be\/)([^&?/]+)/);
      if (match) return `https://www.youtube.com/embed/${match[1]}?autoplay=1`;
    }
    if (isVimeo) {
      const match = videoUrl.match(/vimeo\.com\/(\d+)/);
      if (match) return `https://player.vimeo.com/video/${match[1]}?autoplay=1`;
    }
    return videoUrl;
  };

  const showAdOverlay = currentAd && (phase === 'pre_roll' || phase === 'mid_roll' || phase === 'post_roll');

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-video bg-black rounded-xl overflow-hidden group"
      onMouseMove={resetControlsTimer}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      {/* Ad Overlay */}
      {showAdOverlay && currentAd && (
        <AdOverlay
          ad={currentAd}
          onComplete={onAdComplete}
          onSkip={onAdSkip}
        />
      )}

      {/* Main Video */}
      {isEmbed ? (
        <iframe
          src={phase === 'main_video' ? getEmbedUrl() : ''}
          className="w-full h-full"
          allow="autoplay; fullscreen"
          allowFullScreen
          title={video.title}
        />
      ) : (
        <>
          <video
            ref={videoRef}
            src={videoUrl}
            className="w-full h-full object-contain"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
            onEnded={onVideoEnded}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onClick={handlePlayPause}
          />

          {/* Custom Controls (only for native video) */}
          {phase === 'main_video' && (
            <div
              className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-4 pb-3 pt-8 transition-opacity duration-300 ${
                showControls ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {/* Progress bar */}
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={handleSeek}
                className="w-full h-1 mb-3 accent-amber-500 cursor-pointer"
              />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePlayPause}
                    className="text-white hover:text-amber-500 transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 fill-current" />
                    ) : (
                      <Play className="w-5 h-5 fill-current" />
                    )}
                  </button>
                  <button
                    onClick={handleMute}
                    className="text-white hover:text-amber-500 transition-colors"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </button>
                  <span className="text-white text-xs font-mono">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>
                <button
                  onClick={handleFullscreen}
                  className="text-white hover:text-amber-500 transition-colors"
                >
                  {isFullscreen ? (
                    <Minimize className="w-4 h-4" />
                  ) : (
                    <Maximize className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Play button overlay when paused */}
          {!isPlaying && phase === 'main_video' && (
            <button
              onClick={handlePlayPause}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-16 h-16 rounded-full bg-amber-500/90 flex items-center justify-center shadow-amber hover:bg-amber-500 transition-colors">
                <Play className="w-7 h-7 text-surface-500 fill-surface-500 ml-1" />
              </div>
            </button>
          )}
        </>
      )}

      {/* Phase indicator for embed videos */}
      {isEmbed && showAdOverlay && currentAd && (
        <div className="absolute inset-0 z-30 bg-black flex items-center justify-center">
          <AdOverlay ad={currentAd} onComplete={onAdComplete} onSkip={onAdSkip} />
        </div>
      )}
    </div>
  );
}
