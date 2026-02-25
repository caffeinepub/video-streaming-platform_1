import { Play, TrendingUp, Film } from 'lucide-react';
import { useVideoList } from '../hooks/useQueries';
import VideoCard from '../components/VideoCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@tanstack/react-router';

function VideoCardSkeleton() {
  return (
    <div className="bg-card rounded-xl overflow-hidden border border-border">
      <Skeleton className="w-full aspect-video" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

export default function HomePage() {
  const { data: videos = [], isLoading } = useVideoList();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-surface-300 to-background border-b border-border">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-1/4 w-64 h-64 rounded-full bg-amber-500 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-48 h-48 rounded-full bg-amber-600 blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-1.5 text-sm text-amber-500 font-medium mb-6">
              <TrendingUp className="w-3.5 h-3.5" />
              Your streaming destination
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
              Watch. Stream.{' '}
              <span className="text-gradient">Discover.</span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Explore a curated collection of videos. Premium content with seamless playback.
            </p>
            <div className="mt-8 flex items-center justify-center gap-4">
              <a
                href="#videos"
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-surface-500 font-semibold px-6 py-3 rounded-lg transition-colors shadow-amber"
              >
                <Play className="w-4 h-4 fill-current" />
                Browse Videos
              </a>
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 bg-secondary hover:bg-secondary/80 text-foreground font-medium px-6 py-3 rounded-lg transition-colors border border-border"
              >
                <Film className="w-4 h-4" />
                Upload Video
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Videos Grid */}
      <section id="videos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">All Videos</h2>
            {!isLoading && (
              <p className="text-sm text-muted-foreground mt-1">
                {videos.length} {videos.length === 1 ? 'video' : 'videos'} available
              </p>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <VideoCardSkeleton key={i} />
            ))}
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-20 h-20 rounded-2xl bg-surface-200 flex items-center justify-center mx-auto mb-5">
              <Film className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="font-display text-xl font-semibold text-foreground mb-2">No videos yet</h3>
            <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
              Get started by uploading your first video from the admin panel.
            </p>
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-surface-500 font-semibold px-5 py-2.5 rounded-lg transition-colors"
            >
              <Play className="w-4 h-4 fill-current" />
              Go to Admin
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 animate-fade-in">
            {videos.map((video) => (
              <VideoCard key={video.id.toString()} video={video} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
