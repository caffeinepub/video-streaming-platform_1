import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { type Ad, type Video, type VideoID, type AdID, AdPlacementType, ExternalBlob } from '../backend';

// ─── Admin Check ──────────────────────────────────────────────────────────────

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isCallerAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Video Queries ────────────────────────────────────────────────────────────

export function useGetVideo(videoId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Video>({
    queryKey: ['video', videoId?.toString()],
    queryFn: async () => {
      if (!actor || videoId === null) throw new Error('No actor or videoId');
      return actor.getVideo(videoId);
    },
    enabled: !!actor && !isFetching && videoId !== null,
  });
}

export function useGetVideoAds(videoId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Ad[]>({
    queryKey: ['videoAds', videoId?.toString()],
    queryFn: async () => {
      if (!actor || videoId === null) throw new Error('No actor or videoId');
      return actor.getVideoAds(videoId);
    },
    enabled: !!actor && !isFetching && videoId !== null,
  });
}

export function useGetAd(adId: bigint | null) {
  const { actor, isFetching } = useActor();

  return useQuery<Ad>({
    queryKey: ['ad', adId?.toString()],
    queryFn: async () => {
      if (!actor || adId === null) throw new Error('No actor or adId');
      return actor.getAd(adId);
    },
    enabled: !!actor && !isFetching && adId !== null,
  });
}

// ─── Video Mutations ──────────────────────────────────────────────────────────

export function useUploadVideo() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<VideoID, Error, { title: string; description: string; thumbnailUrl: string; videoUrl: string }>({
    mutationFn: async ({ title, description, thumbnailUrl, videoUrl }) => {
      if (!actor) throw new Error('No actor');
      const thumbnailBlob = ExternalBlob.fromURL(thumbnailUrl);
      const videoBlob = ExternalBlob.fromURL(videoUrl);
      return actor.uploadVideo(title, description, thumbnailBlob, videoBlob);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
    },
  });
}

export function useCreateAd() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<
    AdID,
    Error,
    {
      title: string;
      advertiser: string;
      adMediaUrl: string;
      clickThroughUrl: string;
      durationSeconds: bigint;
      placementType: AdPlacementType;
    }
  >({
    mutationFn: async ({ title, advertiser, adMediaUrl, clickThroughUrl, durationSeconds, placementType }) => {
      if (!actor) throw new Error('No actor');
      const adMediaBlob = ExternalBlob.fromURL(adMediaUrl);
      return actor.createAd(title, advertiser, adMediaBlob, clickThroughUrl, durationSeconds, placementType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ads'] });
    },
  });
}

export function useAttachAdToVideo() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<void, Error, { videoId: VideoID; adId: AdID }>({
    mutationFn: async ({ videoId, adId }) => {
      if (!actor) throw new Error('No actor');
      return actor.attachAdToVideo(videoId, adId);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['videoAds', variables.videoId.toString()] });
    },
  });
}

// ─── Multi-item fetchers (client-side list management) ────────────────────────

/**
 * Fetches a list of videos by scanning IDs from 0 up to a known max.
 * Since the backend doesn't expose a listVideos endpoint, we track IDs in localStorage.
 */
export function useVideoList() {
  const { actor, isFetching } = useActor();

  return useQuery<Video[]>({
    queryKey: ['videos'],
    queryFn: async () => {
      if (!actor) return [];
      const storedIds = getStoredVideoIds();
      if (storedIds.length === 0) return [];

      const results = await Promise.allSettled(
        storedIds.map((id) => actor.getVideo(BigInt(id)))
      );

      return results
        .filter((r): r is PromiseFulfilledResult<Video> => r.status === 'fulfilled')
        .map((r) => r.value);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAdList() {
  const { actor, isFetching } = useActor();

  return useQuery<Ad[]>({
    queryKey: ['ads'],
    queryFn: async () => {
      if (!actor) return [];
      const storedIds = getStoredAdIds();
      if (storedIds.length === 0) return [];

      const results = await Promise.allSettled(
        storedIds.map((id) => actor.getAd(BigInt(id)))
      );

      return results
        .filter((r): r is PromiseFulfilledResult<Ad> => r.status === 'fulfilled')
        .map((r) => r.value);
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Local ID tracking helpers ────────────────────────────────────────────────

const VIDEO_IDS_KEY = 'streamflow_video_ids';
const AD_IDS_KEY = 'streamflow_ad_ids';

export function getStoredVideoIds(): number[] {
  try {
    const raw = localStorage.getItem(VIDEO_IDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addStoredVideoId(id: number) {
  const ids = getStoredVideoIds();
  if (!ids.includes(id)) {
    ids.push(id);
    localStorage.setItem(VIDEO_IDS_KEY, JSON.stringify(ids));
  }
}

export function getStoredAdIds(): number[] {
  try {
    const raw = localStorage.getItem(AD_IDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addStoredAdId(id: number) {
  const ids = getStoredAdIds();
  if (!ids.includes(id)) {
    ids.push(id);
    localStorage.setItem(AD_IDS_KEY, JSON.stringify(ids));
  }
}

export function removeStoredVideoId(id: number) {
  const ids = getStoredVideoIds().filter((v) => v !== id);
  localStorage.setItem(VIDEO_IDS_KEY, JSON.stringify(ids));
}

export function removeStoredAdId(id: number) {
  const ids = getStoredAdIds().filter((v) => v !== id);
  localStorage.setItem(AD_IDS_KEY, JSON.stringify(ids));
}
