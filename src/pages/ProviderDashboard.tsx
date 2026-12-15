import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, type ServiceRequest, type ServiceRequestStatus } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  CheckCircle2,
  Clock,
  Headphones,
  KeyRound,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  RefreshCw,
  Star,
  Truck,
  Wrench,
} from 'lucide-react';
import { toast } from 'sonner';

const ProviderDashboard = () => {
  const { user, tokenClaims } = useAuth();
  const [isOnline, setIsOnline] = useState(true);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{ requests: ServiceRequest[] }>('/api/requests');
      setRequests(data.requests);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to load rescue queue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const updateJobStatus = async (id: string, status: ServiceRequestStatus) => {
    setUpdatingId(id);
    try {
      const data = await apiFetch<{ request: ServiceRequest }>('/api/requests', {
        method: 'PATCH',
        body: JSON.stringify({ id, status }),
      });
      setRequests((prev) => prev.map((item) => (item.id === id ? data.request : item)));
      toast.success(`Job ${data.request.serviceName} updated to "${status.replace('_', ' ')}".`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update job.');
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingJobs = requests.filter((r) => r.status === 'pending');
  const activeJobs = requests.filter(
    (r) => (r.status === 'accepted' || r.status === 'en_route') && r.providerId === user?.id
  );
  const completedJobs = requests.filter(
    (r) => r.status === 'completed' && (!r.providerId || r.providerId === user?.id)
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="bg-gradient-to-r from-secondary to-primary/90 text-white py-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="text-white border-white/50 gap-1">
                <KeyRound className="w-3 h-3" />
                JWT Verified Service Provider
              </Badge>
              {tokenClaims?.exp && (
                <Badge variant="outline" className="text-white/90 border-white/40 text-xs">
                  Session valid until {new Date(tokenClaims.exp * 1000).toLocaleDateString()}
                </Badge>
              )}
            </div>
            <h1 className="text-3xl font-bold">{user?.name} • Dispatch Portal</h1>
            <p className="text-white/90 text-sm">
              {user?.vehicleInfo || 'Rescue Unit'} • {user?.serviceArea || 'Hyderabad Metro'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 bg-white/15 backdrop-blur px-4 py-2 rounded-lg">
              <Switch checked={isOnline} onCheckedChange={setIsOnline} id="provider-online" />
              <label htmlFor="provider-online" className="text-sm font-medium cursor-pointer">
                {isOnline ? 'Online • Accepting Jobs' : 'Offline'}
              </label>
            </div>
            <Button variant="secondary" asChild>
              <Link to="/customer-care">
                <Headphones className="w-4 h-4 mr-1.5" />
                Partner Support
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Open Queue</CardDescription>
              <CardTitle className="text-3xl text-primary">{pendingJobs.length}</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">Awaiting dispatch</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>My Active Jobs</CardDescription>
              <CardTitle className="text-3xl text-secondary">{activeJobs.length}</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">Accepted or en route</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Completed</CardDescription>
              <CardTitle className="text-3xl text-success">{completedJobs.length}</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">Verified rescues</CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Provider Rating</CardDescription>
              <CardTitle className="text-3xl flex items-center gap-1">
                {user?.rating ?? 4.9}
                <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              {(user?.specialties ?? ['Roadside Rescue']).slice(0, 2).join(', ')}
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={fetchJobs} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Dispatch Queue
          </Button>
        </div>

        <Tabs defaultValue="available" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="available">Available ({pendingJobs.length})</TabsTrigger>
            <TabsTrigger value="active">Active ({activeJobs.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completedJobs.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="available" className="space-y-3">
            {!isOnline && (
              <Card className="border-warning bg-warning/10">
                <CardContent className="p-4 text-sm">
                  You are currently marked <strong>Offline</strong>. Toggle Online above to accept new rescue dispatches.
                </CardContent>
              </Card>
            )}

            {loading ? (
              <Card>
                <CardContent className="p-8 flex items-center justify-center gap-2 text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Fetching live rescue requests...
                </CardContent>
              </Card>
            ) : pendingJobs.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  No pending requests right now. New customer requests will appear here.
                </CardContent>
              </Card>
            ) : (
              pendingJobs.map((job) => (
                <Card key={job.id} className={job.priority === 'sos' ? 'border-destructive/60' : ''}>
                  <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Wrench className="w-4 h-4 text-primary" />
                        <span className="font-semibold text-lg">{job.serviceName}</span>
                        <Badge variant="secondary">{job.price}</Badge>
                        {job.priority === 'sos' && <Badge variant="destructive">SOS URGENT</Badge>}
                      </div>
                      <p className="text-sm flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span>{job.location}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Customer: <strong>{job.customerName}</strong> ({job.customerPhone}) • Vehicle: {job.vehicleInfo}
                      </p>
                      {job.notes && <p className="text-xs text-muted-foreground">Notes: {job.notes}</p>}
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant={job.priority === 'sos' ? 'emergency' : 'service'}
                        disabled={!isOnline || updatingId === job.id}
                        onClick={() => updateJobStatus(job.id, 'accepted')}
                      >
                        {updatingId === job.id && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Accept Rescue Job
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="active" className="space-y-3">
            {activeJobs.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  No active jobs yet. Accept a pending request from the Available tab.
                </CardContent>
              </Card>
            ) : (
              activeJobs.map((job) => (
                <Card key={job.id}>
                  <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Truck className="w-4 h-4 text-secondary" />
                        <span className="font-semibold text-lg">{job.serviceName}</span>
                        <Badge variant="outline" className="text-secondary border-secondary">
                          {job.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-sm flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-primary" />
                        {job.location}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Customer: <strong>{job.customerName}</strong> • {job.vehicleInfo}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <a href={`tel:${job.customerPhone.replace(/\s+/g, '')}`}>
                          <Phone className="w-4 h-4 mr-1" />
                          Call Customer
                        </a>
                      </Button>
                      {job.status === 'accepted' && (
                        <Button
                          variant="service"
                          size="sm"
                          disabled={updatingId === job.id}
                          onClick={() => updateJobStatus(job.id, 'en_route')}
                        >
                          <Navigation className="w-4 h-4 mr-1" />
                          Mark En Route
                        </Button>
                      )}
                      <Button
                        variant="default"
                        size="sm"
                        disabled={updatingId === job.id}
                        onClick={() => updateJobStatus(job.id, 'completed')}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-1" />
                        Mark Completed
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-3">
            {completedJobs.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  Completed rescue jobs will appear here.
                </CardContent>
              </Card>
            ) : (
              completedJobs.map((job) => (
                <Card key={job.id}>
                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{job.serviceName}</span>
                        <Badge variant="outline" className="text-success border-success">
                          Completed
                        </Badge>
                        <Badge variant="secondary">{job.price}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {job.customerName} • {job.location}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ProviderDashboard;
