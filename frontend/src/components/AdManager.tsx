import { useState } from 'react';
import { Plus, Trash2, Megaphone, Loader2 } from 'lucide-react';
import { useAdList, useCreateAd, addStoredAdId, removeStoredAdId } from '../hooks/useQueries';
import { AdPlacementType } from '../backend';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useQueryClient } from '@tanstack/react-query';

interface AdFormData {
  title: string;
  advertiser: string;
  adMediaUrl: string;
  clickThroughUrl: string;
  durationSeconds: string;
  placementType: AdPlacementType;
  midRollOffset: string;
}

const emptyForm: AdFormData = {
  title: '',
  advertiser: '',
  adMediaUrl: '',
  clickThroughUrl: '',
  durationSeconds: '30',
  placementType: AdPlacementType.pre_roll,
  midRollOffset: '60',
};

const placementColors: Record<AdPlacementType, string> = {
  [AdPlacementType.pre_roll]: 'text-blue-400 border-blue-400/40',
  [AdPlacementType.mid_roll]: 'text-amber-500 border-amber-500/40',
  [AdPlacementType.post_roll]: 'text-green-400 border-green-400/40',
};

const placementLabels: Record<AdPlacementType, string> = {
  [AdPlacementType.pre_roll]: 'Pre-roll',
  [AdPlacementType.mid_roll]: 'Mid-roll',
  [AdPlacementType.post_roll]: 'Post-roll',
};

export default function AdManager() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<AdFormData>(emptyForm);
  const queryClient = useQueryClient();

  const { data: ads = [], isLoading } = useAdList();
  const createMutation = useCreateAd();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.adMediaUrl.trim()) return;

    // For mid-roll, use the offset as durationSeconds (timestamp trigger)
    const effectiveDuration =
      form.placementType === AdPlacementType.mid_roll
        ? BigInt(form.midRollOffset || '60')
        : BigInt(form.durationSeconds || '30');

    try {
      const id = await createMutation.mutateAsync({
        title: form.title,
        advertiser: form.advertiser,
        adMediaUrl: form.adMediaUrl,
        clickThroughUrl: form.clickThroughUrl,
        durationSeconds: effectiveDuration,
        placementType: form.placementType,
      });
      addStoredAdId(Number(id));
      queryClient.invalidateQueries({ queryKey: ['ads'] });
      setForm(emptyForm);
      setShowForm(false);
    } catch (err) {
      console.error('Create ad failed:', err);
    }
  };

  const handleDelete = (adId: number) => {
    removeStoredAdId(adId);
    queryClient.invalidateQueries({ queryKey: ['ads'] });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl font-bold text-foreground">Ads</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Create and manage ad campaigns</p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-amber-500 hover:bg-amber-600 text-surface-500 font-semibold gap-2"
        >
          <Plus className="w-4 h-4" />
          Create Ad
        </Button>
      </div>

      {/* Create Ad Form */}
      {showForm && (
        <Card className="border-amber-500/30 bg-card animate-fade-in">
          <CardHeader>
            <CardTitle className="text-base font-display">New Ad</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="adTitle">Ad Title *</Label>
                  <Input
                    id="adTitle"
                    placeholder="Summer Sale Ad"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    required
                    className="bg-input border-border"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="advertiser">Advertiser</Label>
                  <Input
                    id="advertiser"
                    placeholder="Brand Name"
                    value={form.advertiser}
                    onChange={(e) => setForm({ ...form, advertiser: e.target.value })}
                    className="bg-input border-border"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="adMediaUrl">Ad Media URL *</Label>
                <Input
                  id="adMediaUrl"
                  placeholder="https://example.com/ad.mp4 or image URL"
                  value={form.adMediaUrl}
                  onChange={(e) => setForm({ ...form, adMediaUrl: e.target.value })}
                  required
                  className="bg-input border-border"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="clickThroughUrl">Click-through URL</Label>
                <Input
                  id="clickThroughUrl"
                  placeholder="https://advertiser.com"
                  value={form.clickThroughUrl}
                  onChange={(e) => setForm({ ...form, clickThroughUrl: e.target.value })}
                  className="bg-input border-border"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Placement Type</Label>
                  <Select
                    value={form.placementType}
                    onValueChange={(v) => setForm({ ...form, placementType: v as AdPlacementType })}
                  >
                    <SelectTrigger className="bg-input border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={AdPlacementType.pre_roll}>Pre-roll (before video)</SelectItem>
                      <SelectItem value={AdPlacementType.mid_roll}>Mid-roll (during video)</SelectItem>
                      <SelectItem value={AdPlacementType.post_roll}>Post-roll (after video)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {form.placementType === AdPlacementType.mid_roll ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="midRollOffset">Trigger at (seconds into video)</Label>
                    <Input
                      id="midRollOffset"
                      type="number"
                      min="1"
                      placeholder="60"
                      value={form.midRollOffset}
                      onChange={(e) => setForm({ ...form, midRollOffset: e.target.value })}
                      className="bg-input border-border"
                    />
                    <p className="text-xs text-muted-foreground">Ad will appear at this timestamp</p>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <Label htmlFor="durationSeconds">Duration (seconds)</Label>
                    <Input
                      id="durationSeconds"
                      type="number"
                      min="1"
                      placeholder="30"
                      value={form.durationSeconds}
                      onChange={(e) => setForm({ ...form, durationSeconds: e.target.value })}
                      className="bg-input border-border"
                    />
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-1">
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="bg-amber-500 hover:bg-amber-600 text-surface-500 font-semibold gap-2"
                >
                  {createMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                  Create Ad
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => { setShowForm(false); setForm(emptyForm); }}
                >
                  Cancel
                </Button>
              </div>
              {createMutation.isError && (
                <p className="text-sm text-destructive">Failed to create ad. Please try again.</p>
              )}
            </form>
          </CardContent>
        </Card>
      )}

      {/* Ad List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
        </div>
      ) : ads.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <Megaphone className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No ads yet. Create your first ad above.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {ads.map((ad) => (
            <div
              key={ad.id.toString()}
              className="flex items-center gap-4 bg-card border border-border rounded-lg p-4 hover:border-amber-500/30 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-foreground text-sm">{ad.title}</span>
                  <Badge
                    variant="outline"
                    className={`text-xs py-0 ${placementColors[ad.placementType]}`}
                  >
                    {placementLabels[ad.placementType]}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-muted-foreground">{ad.advertiser}</span>
                  <span className="text-xs text-muted-foreground">
                    {ad.placementType === AdPlacementType.mid_roll
                      ? `Triggers at ${Number(ad.durationSeconds)}s`
                      : `${Number(ad.durationSeconds)}s`}
                  </span>
                  <span className="text-xs text-muted-foreground">ID: {ad.id.toString()}</span>
                </div>
              </div>
              <button
                onClick={() => handleDelete(Number(ad.id))}
                className="p-2 text-muted-foreground hover:text-destructive transition-colors rounded-md hover:bg-destructive/10 flex-shrink-0"
                title="Remove ad"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
