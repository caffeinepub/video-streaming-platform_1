import { Settings, Film, Megaphone, Link2, Eye } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import VideoManager from '../components/VideoManager';
import AdManager from '../components/AdManager';
import AdAssignment from '../components/AdAssignment';
import { useIsCallerAdmin } from '../hooks/useQueries';

export default function AdminPage() {
  const { data: isAdmin = false, isLoading: isAdminLoading } = useIsCallerAdmin();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-amber-500/15 flex items-center justify-center">
            <Settings className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Admin Panel</h1>
            <p className="text-sm text-muted-foreground">Manage videos, ads, and assignments</p>
          </div>
        </div>
      </div>

      {/* Read-only banner for non-admins */}
      {!isAdminLoading && !isAdmin && (
        <Alert className="mb-6 border-amber-500/30 bg-amber-500/10">
          <Eye className="w-4 h-4 text-amber-500" />
          <AlertDescription className="text-amber-200/80 ml-2">
            You are viewing this page in <span className="font-semibold text-amber-400">read-only mode</span>. Only admins can upload videos, create ads, or make assignments.
          </AlertDescription>
        </Alert>
      )}

      {/* Tabs */}
      <Tabs defaultValue="videos" className="space-y-6">
        <TabsList className="bg-card border border-border p-1 h-auto gap-1">
          <TabsTrigger
            value="videos"
            className="flex items-center gap-2 data-[state=active]:bg-amber-500 data-[state=active]:text-surface-500 data-[state=active]:font-semibold rounded-md px-4 py-2 text-sm transition-all"
          >
            <Film className="w-4 h-4" />
            Videos
          </TabsTrigger>
          <TabsTrigger
            value="ads"
            className="flex items-center gap-2 data-[state=active]:bg-amber-500 data-[state=active]:text-surface-500 data-[state=active]:font-semibold rounded-md px-4 py-2 text-sm transition-all"
          >
            <Megaphone className="w-4 h-4" />
            Ads
          </TabsTrigger>
          <TabsTrigger
            value="assign"
            className="flex items-center gap-2 data-[state=active]:bg-amber-500 data-[state=active]:text-surface-500 data-[state=active]:font-semibold rounded-md px-4 py-2 text-sm transition-all"
          >
            <Link2 className="w-4 h-4" />
            Assign Ads
          </TabsTrigger>
        </TabsList>

        <TabsContent value="videos" className="mt-0">
          <VideoManager />
        </TabsContent>

        <TabsContent value="ads" className="mt-0">
          <AdManager />
        </TabsContent>

        <TabsContent value="assign" className="mt-0">
          <AdAssignment />
        </TabsContent>
      </Tabs>
    </div>
  );
}
