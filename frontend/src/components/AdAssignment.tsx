import { useState } from 'react';
import { Link2, Loader2, CheckCircle2 } from 'lucide-react';
import { useVideoList, useAdList, useAttachAdToVideo } from '../hooks/useQueries';
import { AdPlacementType } from '../backend';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const placementLabels: Record<AdPlacementType, string> = {
  [AdPlacementType.pre_roll]: 'Pre-roll',
  [AdPlacementType.mid_roll]: 'Mid-roll',
  [AdPlacementType.post_roll]: 'Post-roll',
};

export default function AdAssignment() {
  const [selectedVideoId, setSelectedVideoId] = useState<string>('');
  const [selectedAdId, setSelectedAdId] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState('');

  const { data: videos = [] } = useVideoList();
  const { data: ads = [] } = useAdList();
  const attachMutation = useAttachAdToVideo();

  const selectedAd = ads.find((a) => a.id.toString() === selectedAdId);

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVideoId || !selectedAdId) return;

    try {
      await attachMutation.mutateAsync({
        videoId: BigInt(selectedVideoId),
        adId: BigInt(selectedAdId),
      });
      setSuccessMsg(`Ad "${selectedAd?.title}" assigned successfully!`);
      setSelectedAdId('');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error('Assign failed:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-foreground">Assign Ads to Videos</h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Link ads to specific videos to control when and where they appear
        </p>
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-base font-display flex items-center gap-2">
            <Link2 className="w-4 h-4 text-amber-500" />
            Ad Assignment
          </CardTitle>
          <CardDescription>
            Select a video and an ad to attach. The ad will play based on its placement type.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAssign} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Select Video</Label>
                <Select value={selectedVideoId} onValueChange={setSelectedVideoId}>
                  <SelectTrigger className="bg-input border-border">
                    <SelectValue placeholder="Choose a video..." />
                  </SelectTrigger>
                  <SelectContent>
                    {videos.length === 0 ? (
                      <SelectItem value="none" disabled>No videos available</SelectItem>
                    ) : (
                      videos.map((v) => (
                        <SelectItem key={v.id.toString()} value={v.id.toString()}>
                          {v.title}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Select Ad</Label>
                <Select value={selectedAdId} onValueChange={setSelectedAdId}>
                  <SelectTrigger className="bg-input border-border">
                    <SelectValue placeholder="Choose an ad..." />
                  </SelectTrigger>
                  <SelectContent>
                    {ads.length === 0 ? (
                      <SelectItem value="none" disabled>No ads available</SelectItem>
                    ) : (
                      ads.map((a) => (
                        <SelectItem key={a.id.toString()} value={a.id.toString()}>
                          {a.title} ({placementLabels[a.placementType]})
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Preview */}
            {selectedAd && selectedVideoId && (
              <div className="bg-secondary/50 rounded-lg p-3 border border-border text-sm animate-fade-in">
                <p className="text-muted-foreground">
                  <span className="text-foreground font-medium">{selectedAd.title}</span>
                  {' '}will play as a{' '}
                  <Badge variant="outline" className="text-amber-500 border-amber-500/40 text-xs mx-1">
                    {placementLabels[selectedAd.placementType]}
                  </Badge>
                  {' '}ad
                  {selectedAd.placementType === AdPlacementType.mid_roll && (
                    <> at <span className="text-foreground font-medium">{Number(selectedAd.durationSeconds)}s</span> into the video</>
                  )}.
                </p>
              </div>
            )}

            <div className="flex items-center gap-3">
              <Button
                type="submit"
                disabled={!selectedVideoId || !selectedAdId || attachMutation.isPending}
                className="bg-amber-500 hover:bg-amber-600 text-surface-500 font-semibold gap-2"
              >
                {attachMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                <Link2 className="w-4 h-4" />
                Assign Ad
              </Button>

              {successMsg && (
                <span className="flex items-center gap-1.5 text-sm text-green-400 animate-fade-in">
                  <CheckCircle2 className="w-4 h-4" />
                  {successMsg}
                </span>
              )}

              {attachMutation.isError && (
                <span className="text-sm text-destructive">Assignment failed. Please try again.</span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            type: 'Pre-roll',
            desc: 'Plays before the main video starts. Great for brand awareness.',
            color: 'text-blue-400',
            bg: 'bg-blue-400/10 border-blue-400/20',
          },
          {
            type: 'Mid-roll',
            desc: 'Interrupts the video at a set timestamp. High engagement.',
            color: 'text-amber-500',
            bg: 'bg-amber-500/10 border-amber-500/20',
          },
          {
            type: 'Post-roll',
            desc: 'Plays after the video ends. Good for call-to-action.',
            color: 'text-green-400',
            bg: 'bg-green-400/10 border-green-400/20',
          },
        ].map(({ type, desc, color, bg }) => (
          <div key={type} className={`rounded-lg border p-4 ${bg}`}>
            <p className={`text-sm font-semibold ${color} mb-1`}>{type}</p>
            <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
