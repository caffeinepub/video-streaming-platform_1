import { useState, useEffect, useRef } from 'react';
import { X, ExternalLink, SkipForward } from 'lucide-react';
import { type Ad } from '../backend';
import { Button } from '@/components/ui/button';

interface AdOverlayProps {
  ad: Ad;
  onComplete: () => void;
  onSkip: () => void;
}

export default function AdOverlay({ ad, onComplete, onSkip }: AdOverlayProps) {
  const [secondsLeft, setSecondsLeft] = useState(Number(ad.durationSeconds));
  const [canSkip, setCanSkip] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const SKIP_DELAY = 5;

  useEffect(() => {
    setSecondsLeft(Number(ad.durationSeconds));
    setCanSkip(false);

    const skipTimer = setTimeout(() => setCanSkip(true), SKIP_DELAY * 1000);

    const countdownInterval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearTimeout(skipTimer);
      clearInterval(countdownInterval);
    };
  }, [ad.id, ad.durationSeconds]);

  // Auto-complete when countdown reaches 0
  useEffect(() => {
    if (secondsLeft === 0) {
      const t = setTimeout(onComplete, 500);
      return () => clearTimeout(t);
    }
  }, [secondsLeft, onComplete]);

  const adMediaUrl = ad.adMedia.getDirectURL();
  const isVideo = adMediaUrl.match(/\.(mp4|webm|ogg|mov)(\?.*)?$/i);

  const handleAdClick = () => {
    if (ad.clickThroughUrl) {
      window.open(ad.clickThroughUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="absolute inset-0 z-20 bg-surface-500 flex flex-col">
      {/* Ad media */}
      <div
        className="flex-1 relative cursor-pointer"
        onClick={handleAdClick}
        title={ad.clickThroughUrl ? 'Click to visit advertiser' : undefined}
      >
        {isVideo ? (
          <video
            ref={videoRef}
            src={adMediaUrl}
            className="w-full h-full object-contain"
            autoPlay
            muted={false}
            onEnded={onComplete}
          />
        ) : (
          <img
            src={adMediaUrl}
            alt={ad.title}
            className="w-full h-full object-contain"
          />
        )}

        {/* Click-through banner */}
        {ad.clickThroughUrl && (
          <div className="absolute bottom-0 left-0 right-0 bg-surface-500/70 backdrop-blur-sm px-4 py-2 flex items-center gap-2">
            <ExternalLink className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
            <span className="text-xs text-foreground truncate">{ad.clickThroughUrl}</span>
          </div>
        )}
      </div>

      {/* Ad controls bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-surface-400 border-t border-border">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-amber-500 bg-amber-500/15 px-2 py-0.5 rounded">
            AD
          </span>
          <span className="text-xs text-muted-foreground font-medium">{ad.title}</span>
          <span className="text-xs text-muted-foreground">· {ad.advertiser}</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">
            {secondsLeft > 0 ? `${secondsLeft}s` : 'Done'}
          </span>
          {canSkip ? (
            <Button
              size="sm"
              variant="outline"
              onClick={onSkip}
              className="h-7 text-xs gap-1.5 border-amber-500/50 text-amber-500 hover:bg-amber-500/10"
            >
              <SkipForward className="w-3 h-3" />
              Skip Ad
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground bg-secondary px-2.5 py-1 rounded">
              Skip in {Math.max(0, SKIP_DELAY - (Number(ad.durationSeconds) - secondsLeft))}s
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
