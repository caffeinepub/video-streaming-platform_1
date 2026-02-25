import { useState, useRef, useCallback, useEffect } from 'react';
import { Plus, Trash2, Film, ExternalLink, Loader2, UploadCloud, X } from 'lucide-react';
import { useVideoList, useUploadVideo, useIsCallerAdmin, addStoredVideoId, removeStoredVideoId } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useQueryClient } from '@tanstack/react-query';

interface VideoFormData {
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
}

const emptyForm: VideoFormData = {
  title: '',
  description: '',
  thumbnailUrl: '',
  videoUrl: '',
};

export default function VideoManager() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<VideoFormData>(emptyForm);
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const { data: videos = [], isLoading } = useVideoList();
  const { data: isAdmin = false } = useIsCallerAdmin();
  const uploadMutation = useUploadVideo();

  // Revoke object URL on unmount or when a new one is created
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const applyFile = useCallback(
    (file: File) => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      const url = URL.createObjectURL(file);
      setSelectedFile(file);
      setObjectUrl(url);
      setForm((prev) => ({ ...prev, videoUrl: url }));
    },
    [objectUrl],
  );

  const clearFile = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setSelectedFile(null);
    setObjectUrl(null);
    setForm((prev) => ({ ...prev, videoUrl: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('video/')) {
      applyFile(file);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) applyFile(file);
  };

  const handleDropZoneClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.videoUrl.trim()) return;

    try {
      const id = await uploadMutation.mutateAsync(form);
      addStoredVideoId(Number(id));
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      // Cleanup object URL after successful upload
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setSelectedFile(null);
      setObjectUrl(null);
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      console.error('Upload failed:', err);
    }
  };

  const handleCancel = () => {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setSelectedFile(null);
    setObjectUrl(null);
    setShowForm(false);
    setForm(emptyForm);
  };

  const handleDelete = (videoId: number) => {
    removeStoredVideoId(videoId);
    queryClient.invalidateQueries({ queryKey: ['videos'] });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-foreground">Videos</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isAdmin ? 'Manage your video library' : 'Video library (read-only)'}
          </p>
        </div>
        {isAdmin && (
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-amber-500 hover:bg-amber-600 text-surface-500 font-semibold gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Video
          </Button>
        )}
      </div>

      {/* Add Video Form — admin only */}
      {isAdmin && showForm && (
        <Card className="border-amber-500/30 bg-card animate-fade-in">
          <CardHeader>
            <CardTitle className="text-base font-display">Add New Video</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    placeholder="Video title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                    className="bg-input border-border"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
                  <Input
                    id="thumbnailUrl"
                    placeholder="https://example.com/thumb.jpg"
                    value={form.thumbnailUrl}
                    onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                    className="bg-input border-border"
                  />
                </div>
              </div>

              {/* Drag & Drop Zone */}
              <div className="space-y-1.5">
                <Label>Upload from Computer</Label>
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={handleFileInputChange}
                />
                {selectedFile ? (
                  <div className="flex items-center gap-3 px-4 py-3 rounded-lg border border-amber-500/50 bg-amber-500/10">
                    <Film className="w-5 h-5 text-amber-500 flex-shrink-0" />
                    <span className="text-sm text-foreground flex-1 truncate">{selectedFile.name}</span>
                    <button
                      type="button"
                      onClick={clearFile}
                      className="p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors flex-shrink-0"
                      title="Remove file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={handleDropZoneClick}
                    onKeyDown={(e) => e.key === 'Enter' && handleDropZoneClick()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={[
                      'flex flex-col items-center justify-center gap-2 px-4 py-8 rounded-lg border-2 border-dashed cursor-pointer transition-all select-none',
                      isDragOver
                        ? 'border-amber-500 bg-amber-500/10 scale-[1.01]'
                        : 'border-border hover:border-amber-500/50 hover:bg-secondary/50',
                    ].join(' ')}
                  >
                    <UploadCloud
                      className={`w-8 h-8 transition-colors ${isDragOver ? 'text-amber-500' : 'text-muted-foreground'}`}
                    />
                    <p className="text-sm text-muted-foreground text-center">
                      <span className="font-medium text-foreground">Drag & drop</span> a video file here,
                      or{' '}
                      <span className="text-amber-500 font-medium">click to browse</span>
                    </p>
                    <p className="text-xs text-muted-foreground">MP4, WebM, MOV, AVI and more</p>
                  </div>
                )}
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  or use a URL
                </span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Video URL */}
              <div className="space-y-1.5">
                <Label htmlFor="videoUrl">Video URL *</Label>
                <Input
                  id="videoUrl"
                  placeholder="https://example.com/video.mp4 or YouTube URL"
                  value={form.videoUrl}
                  onChange={(e) => {
                    // If user types a URL manually, clear the file selection
                    if (selectedFile) {
                      if (objectUrl) URL.revokeObjectURL(objectUrl);
                      setSelectedFile(null);
                      setObjectUrl(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }
                    setForm({ ...form, videoUrl: e.target.value });
                  }}
                  required
                  className="bg-input border-border"
                />
                {selectedFile && (
                  <p className="text-xs text-amber-500/80">
                    Populated from selected file — you can also paste an external URL to override.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Video description..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="bg-input border-border resize-none"
                />
              </div>
              <div className="flex gap-3 pt-1">
                <Button
                  type="submit"
                  disabled={uploadMutation.isPending}
                  className="bg-amber-500 hover:bg-amber-600 text-surface-500 font-semibold gap-2"
                >
                  {uploadMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  Upload Video
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
              </div>
              {uploadMutation.isError && (
                <p className="text-sm text-destructive">Failed to upload video. Please try again.</p>
              )}
            </form>
          </CardContent>
        </Card>
      )}

      {/* Video List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <Film className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No videos yet.{isAdmin ? ' Add your first video above.' : ''}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {videos.map((video) => (
            <div
              key={video.id.toString()}
              className="flex items-center gap-4 bg-card border border-border rounded-lg p-4 hover:border-amber-500/30 transition-colors"
            >
              {/* Thumbnail */}
              <div className="w-24 h-14 rounded-md overflow-hidden bg-surface-200 flex-shrink-0">
                <img
                  src={video.thumbnail.getDirectURL() || '/assets/generated/thumbnail-placeholder.dim_640x360.png'}
                  alt={video.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src =
                      '/assets/generated/thumbnail-placeholder.dim_640x360.png';
                  }}
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground text-sm truncate">{video.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">{video.description}</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-muted-foreground">
                    ID: {video.id.toString()}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {Number(video.viewCount)} views
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <a
                  href={`/video/${video.id.toString()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-muted-foreground hover:text-amber-500 transition-colors rounded-md hover:bg-secondary"
                  title="View video"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                {isAdmin && (
                  <button
                    onClick={() => handleDelete(Number(video.id))}
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors rounded-md hover:bg-destructive/10"
                    title="Remove from list"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
