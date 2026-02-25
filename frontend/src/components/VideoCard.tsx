import { Link } from '@tanstack/react-router';
import { Eye, Play } from 'lucide-react';
import { type Video } from '../backend';

interface VideoCardProps {
  video: Video;
}

function formatViewCount(count: bigint): string {
  const n = Number(count);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export default function VideoCard({ video }: VideoCardProps) {
  const thumbnailSrc = video.thumbnail.getDirectURL() || '/assets/generated/thumbnail-placeholder.dim_640x360.png';

  return (
    <Link
      to="/video/$id"
      params={{ id: video.id.toString() }}
      className="group block"
    >
      <article className="bg-card rounded-xl overflow-hidden border border-border card-hover shadow-card">
        {/* Thumbnail */}
        <div className="relative aspect-video overflow-hidden bg-surface-100">
          <img
            src={thumbnailSrc}
            alt={video.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                '/assets/generated/thumbnail-placeholder.dim_640x360.png';
            }}
          />
          {/* Play overlay */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-surface-500/40">
            <div className="w-14 h-14 rounded-full bg-amber-500 flex items-center justify-center shadow-amber">
              <Play className="w-6 h-6 text-surface-500 fill-surface-500 ml-0.5" />
            </div>
          </div>
          {/* View count badge */}
          <div className="absolute bottom-2 right-2 flex items-center gap-1 bg-surface-500/80 backdrop-blur-sm rounded-md px-2 py-0.5 text-xs text-foreground">
            <Eye className="w-3 h-3" />
            {formatViewCount(video.viewCount)}
          </div>
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-display font-semibold text-foreground text-sm leading-snug line-clamp-2 group-hover:text-amber-500 transition-colors">
            {video.title}
          </h3>
          {video.description && (
            <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
              {video.description}
            </p>
          )}
        </div>
      </article>
    </Link>
  );
}
