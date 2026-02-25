import { useParams, Link } from '@tanstack/react-router';
import { useEffect } from 'react';
import { ArrowLeft, Eye, Calendar, User } from 'lucide-react';
import { useGetVideo, useGetVideoAds } from '../hooks/useQueries';
import VideoPlayer from '../components/VideoPlayer';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { AdPlacementType } from '../backend';

export default function VideoPlayerPage() {
  const { id } = useParams({ from: '/video/$id' });
  const videoId = BigInt(id);

  const { data: video, isLoading: videoLoading, error: videoError } = useGetVideo(videoId);
  const { data: ads = [], isLoading: adsLoading } = useGetVideoAds(videoId);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  const formatDate = (timestamp: bigint) => {
    const ms = Number(timestamp) / 1_000_000;
    return new Date(ms).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const placementLabel = (type: AdPlacementType) => {
    switch (type) {
      case AdPlacementType.pre_roll: return 'Pre-roll';
      case AdPlacementType.mid_roll: return 'Mid-roll';
      case AdPlacementType.post_roll: return 'Post-roll';
    }
  };

  if (videoError) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-destructive text-lg font-medium">Video not found.</p>
        <Link to="/" className="mt-4 inline-flex items-center gap-2 text-amber-500 hover:text-amber-400">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Back link */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-amber-500 transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Videos
      </Link>

      {/* Player */}
      {videoLoading || adsLoading ? (
        <Skeleton className="w-full aspect-video rounded-xl" />
      ) : video ? (
        <VideoPlayer video={video} ads={ads} />
      ) : null}

      {/* Video Info */}
      <div className="mt-6">
        {videoLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : video ? (
          <>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground leading-tight">
              {video.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                {Number(video.viewCount).toLocaleString()} views
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {formatDate(video.uploadTimestamp)}
              </span>
              <span className="flex items-center gap-1.5">
                <User className="w-4 h-4" />
                <span className="font-mono text-xs truncate max-w-[120px]">
                  {video.owner.toString().slice(0, 12)}…
                </span>
              </span>
            </div>

            {video.description && (
              <div className="mt-4 p-4 bg-card rounded-lg border border-border">
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {video.description}
                </p>
              </div>
            )}

            {/* Ads info */}
            {ads.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Ads in this video
                </h2>
                <div className="flex flex-wrap gap-2">
                  {ads.map((ad) => (
                    <div
                      key={ad.id.toString()}
                      className="flex items-center gap-2 bg-card border border-border rounded-lg px-3 py-2 text-xs"
                    >
                      <Badge variant="outline" className="text-amber-500 border-amber-500/40 text-xs py-0">
                        {placementLabel(ad.placementType)}
                      </Badge>
                      <span className="text-foreground font-medium">{ad.title}</span>
                      <span className="text-muted-foreground">· {ad.advertiser}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
