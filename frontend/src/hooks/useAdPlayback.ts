import { useState, useCallback, useRef } from 'react';
import { type Ad, AdPlacementType } from '../backend';

export type AdPhase = 'pre_roll' | 'main_video' | 'mid_roll' | 'post_roll' | 'done';

interface UseAdPlaybackOptions {
  ads: Ad[];
}

interface UseAdPlaybackReturn {
  phase: AdPhase;
  currentAd: Ad | null;
  playedAdIds: Set<string>;
  startPlayback: () => void;
  onAdComplete: () => void;
  onAdSkip: () => void;
  onVideoTimeUpdate: (currentTime: number) => void;
  onVideoEnded: () => void;
  resetPlayback: () => void;
}

export function useAdPlayback({ ads }: UseAdPlaybackOptions): UseAdPlaybackReturn {
  const [phase, setPhase] = useState<AdPhase>('pre_roll');
  const [currentAd, setCurrentAd] = useState<Ad | null>(null);
  const [playedAdIds, setPlayedAdIds] = useState<Set<string>>(new Set());
  const midRollTriggeredRef = useRef<Set<string>>(new Set());

  const preRollAds = ads.filter((a) => a.placementType === AdPlacementType.pre_roll);
  const midRollAds = ads.filter((a) => a.placementType === AdPlacementType.mid_roll);
  const postRollAds = ads.filter((a) => a.placementType === AdPlacementType.post_roll);

  const markPlayed = useCallback((adId: string) => {
    setPlayedAdIds((prev) => new Set([...prev, adId]));
  }, []);

  const startPlayback = useCallback(() => {
    const unplayedPreRoll = preRollAds.find((a) => !playedAdIds.has(a.id.toString()));
    if (unplayedPreRoll) {
      setCurrentAd(unplayedPreRoll);
      setPhase('pre_roll');
    } else {
      setCurrentAd(null);
      setPhase('main_video');
    }
  }, [preRollAds, playedAdIds]);

  const advanceAfterAd = useCallback(
    (completedAd: Ad) => {
      markPlayed(completedAd.id.toString());

      if (phase === 'pre_roll') {
        const nextPreRoll = preRollAds.find(
          (a) => !playedAdIds.has(a.id.toString()) && a.id !== completedAd.id
        );
        if (nextPreRoll) {
          setCurrentAd(nextPreRoll);
        } else {
          setCurrentAd(null);
          setPhase('main_video');
        }
      } else if (phase === 'mid_roll') {
        setCurrentAd(null);
        setPhase('main_video');
      } else if (phase === 'post_roll') {
        const nextPostRoll = postRollAds.find(
          (a) => !playedAdIds.has(a.id.toString()) && a.id !== completedAd.id
        );
        if (nextPostRoll) {
          setCurrentAd(nextPostRoll);
        } else {
          setCurrentAd(null);
          setPhase('done');
        }
      }
    },
    [phase, preRollAds, postRollAds, playedAdIds, markPlayed]
  );

  const onAdComplete = useCallback(() => {
    if (currentAd) advanceAfterAd(currentAd);
  }, [currentAd, advanceAfterAd]);

  const onAdSkip = useCallback(() => {
    if (currentAd) advanceAfterAd(currentAd);
  }, [currentAd, advanceAfterAd]);

  const onVideoTimeUpdate = useCallback(
    (currentTime: number) => {
      if (phase !== 'main_video') return;

      for (const ad of midRollAds) {
        const adKey = ad.id.toString();
        if (midRollTriggeredRef.current.has(adKey)) continue;
        if (playedAdIds.has(adKey)) continue;

        // Use durationSeconds as the timestamp offset for mid-roll
        const triggerTime = Number(ad.durationSeconds);
        if (currentTime >= triggerTime) {
          midRollTriggeredRef.current.add(adKey);
          setCurrentAd(ad);
          setPhase('mid_roll');
          break;
        }
      }
    },
    [phase, midRollAds, playedAdIds]
  );

  const onVideoEnded = useCallback(() => {
    const unplayedPostRoll = postRollAds.find((a) => !playedAdIds.has(a.id.toString()));
    if (unplayedPostRoll) {
      setCurrentAd(unplayedPostRoll);
      setPhase('post_roll');
    } else {
      setCurrentAd(null);
      setPhase('done');
    }
  }, [postRollAds, playedAdIds]);

  const resetPlayback = useCallback(() => {
    setPhase('pre_roll');
    setCurrentAd(null);
    setPlayedAdIds(new Set());
    midRollTriggeredRef.current = new Set();
  }, []);

  return {
    phase,
    currentAd,
    playedAdIds,
    startPlayback,
    onAdComplete,
    onAdSkip,
    onVideoTimeUpdate,
    onVideoEnded,
    resetPlayback,
  };
}
