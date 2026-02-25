import { Play, Heart } from 'lucide-react';

export default function Footer() {
  const year = new Date().getFullYear();
  const appId = encodeURIComponent(window.location.hostname || 'streamflow-app');

  return (
    <footer className="border-t border-border bg-surface-400/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-amber-500 flex items-center justify-center">
              <Play className="w-4 h-4 text-surface-500 fill-surface-500" />
            </div>
            <span className="font-display font-semibold text-foreground">StreamFlow</span>
          </div>

          {/* Copyright */}
          <p className="text-sm text-muted-foreground">
            © {year} StreamFlow. All rights reserved.
          </p>

          {/* Attribution */}
          <p className="text-sm text-muted-foreground flex items-center gap-1.5">
            Built with{' '}
            <Heart className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            {' '}using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${appId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-500 hover:text-amber-400 transition-colors font-medium"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
