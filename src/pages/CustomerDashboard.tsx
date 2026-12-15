import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import MapView from '@/components/MapView';
import ChatAssistant from '@/components/ChatAssistant';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, type ServiceRequest } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Car,
  Fuel,
  Wrench,
  Truck,
  Shield,
  MapPin,
  Clock,
  KeyRound,
  Headphones,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import heroImage from '@/assets/hero-rescue.jpg';
import { toast } from 'sonner';

const SERVICE_TYPES = [
  { id: 'fuel', name: 'Fuel Delivery', icon: Fuel, price: '₹150', eta: '10-15 min' },
  { id: 'mechanic', name: 'Mechanic', icon: Wrench, price: '₹300', eta: '20-30 min' },
  { id: 'tow', name: 'Towing Service', icon: Truck, price: '₹500', eta: '15-25 min' },
  { id: 'tire', name: 'Tire Change', icon: Car, price: '₹200', eta: '15-20 min' },
  { id: 'battery', name: 'Battery Jump', icon: Car, price: '₹150', eta: '10-15 min' },
  { id: 'firstaid', name: 'First Aid', icon: Shield, price: '₹100', eta: '5-10 min' },
];

const STATUS_BADGE: Record<ServiceRequest['status'], { label: string; className: string }> = {
  pending: { label: 'Pending Dispatch', className: 'bg-warning/20 text-foreground border-warning' },
  accepted: { label: 'Provider Assigned', className: 'bg-secondary/15 text-secondary border-secondary' },
  en_route: { label: 'Helper En Route', className: 'bg-primary/15 text-primary border-primary' },
  completed: { label: 'Completed', className: 'bg-success/15 text-success border-success' },
};

const CustomerDashboard = () => {
  const { user, tokenClaims } = useAuth();
  const [activeTab, setActiveTab] = useState('request');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('fuel');
  const [location, setLocation] = useState('Hitech City Cyber Towers, Hyderabad');
  const [vehicleInfo, setVehicleInfo] = useState(user?.vehicleInfo || '');
  const [notes, setNotes] = useState('');
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.vehicleInfo && !vehicleInfo) {
      setVehicleInfo(user.vehicleInfo);
    }
  }, [user?.vehicleInfo, vehicleInfo]);

  const fetchRequests = useCallback(async () => {
    setLoadingRequests(true);
    try {
      const data = await apiFetch<{ requests: ServiceRequest[] }>('/api/requests');
      setRequests(data.requests);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to load rescue requests.');
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const submitRescueRequest = async (priority: 'standard' | 'sos', overrideServiceId?: string) => {
    setSubmitting(true);
    try {
      const serviceId = overrideServiceId || selectedServiceId;
      const data = await apiFetch<{ request: ServiceRequest }>('/api/requests', {
        method: 'POST',
        body: JSON.stringify({
          serviceId,
          location,
          vehicleInfo,
          notes: priority === 'sos' ? 'URGENT SOS DISPATCH REQUESTED BY CUSTOMER' : notes,
          priority,
        }),
      });
      setRequests((prev) => [data.request, ...prev]);
      setNotes('');
      toast.success(
        priority === 'sos'
          ? 'SOS Emergency Alert dispatched! Nearby units alerted.'
          : `${data.request.serviceName} request submitted!`
      );
      setActiveTab('tracking');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create rescue request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitRescueRequest('standard');
  };

  const activeRequest =
    requests.find((r) => r.status !== 'completed') ?? requests[0] ?? null;

  const jwtExpiryText = tokenClaims?.exp
    ? new Date(tokenClaims.exp * 1000).toLocaleString()
    : 'Valid';

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div
        className="relative h-56 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary/85 to-secondary/85" />
        <div className="relative z-10 container mx-auto h-full px-4 flex flex-col md:flex-row items-center justify-between gap-4 py-6 text-white">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge variant="outline" className="text-white border-white/50 gap-1">
                <KeyRound className="w-3 h-3" />
                JWT Authenticated Customer
              </Badge>
              <Badge variant="outline" className="text-white/90 border-white/40 text-xs">
                Token expires: {jwtExpiryText}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold">Welcome, {user?.name}</h1>
            <p className="text-white/90 text-sm">
              {user?.vehicleInfo || 'Passenger Vehicle'} • {user?.phone}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="sos"
              size="lg"
              disabled={submitting}
              onClick={() => submitRescueRequest('sos', 'sos')}
            >
              <Shield className="w-5 h-5 mr-2" />
              Trigger SOS Emergency
            </Button>
            <Button variant="secondary" asChild>
              <Link to="/customer-care">
                <Headphones className="w-4 h-4 mr-2" />
                Customer Care
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
            <TabsTrigger value="request">Request Help</TabsTrigger>
            <TabsTrigger value="tracking">Live Tracking</TabsTrigger>
            <TabsTrigger value="history">My Requests ({requests.length})</TabsTrigger>
            <TabsTrigger value="assistant">AI Assistant</TabsTrigger>
          </TabsList>

          <TabsContent value="request" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <h2 className="text-2xl font-bold">1. Select Roadside Service</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {SERVICE_TYPES.map((service) => {
                    const Icon = service.icon;
                    const isSelected = selectedServiceId === service.id;
                    return (
                      <Card
                        key={service.id}
                        className={`cursor-pointer transition-all hover:shadow-md ${
                          isSelected ? 'ring-2 ring-primary bg-primary/5' : ''
                        }`}
                        onClick={() => setSelectedServiceId(service.id)}
                      >
                        <CardHeader className="text-center pb-2">
                          <Icon className="w-8 h-8 mx-auto text-primary mb-2" />
                          <CardTitle className="text-sm">{service.name}</CardTitle>
                          <CardDescription className="text-xs">{service.eta}</CardDescription>
                        </CardHeader>
                        <CardContent className="pt-0 text-center">
                          <Badge variant={isSelected ? 'default' : 'secondary'}>{service.price}</Badge>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>2. Dispatch Details</CardTitle>
                  <CardDescription>
                    Selected:{' '}
                    <strong>
                      {SERVICE_TYPES.find((s) => s.id === selectedServiceId)?.name}
                    </strong>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleFormSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="pickup-location">Pickup Location</Label>
                      <Input
                        id="pickup-location"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Landmark, road, or area in Hyderabad"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="customer-vehicle">Vehicle Details</Label>
                      <Input
                        id="customer-vehicle"
                        value={vehicleInfo}
                        onChange={(e) => setVehicleInfo(e.target.value)}
                        placeholder="e.g. Hyundai i20 • TS09EA1234"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="rescue-notes">Issue Notes (Optional)</Label>
                      <Textarea
                        id="rescue-notes"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Describe symptoms or exact landmark..."
                      />
                    </div>
                    <Button type="submit" variant="hero" className="w-full" disabled={submitting}>
                      {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      Dispatch Certified Helper
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="tracking">
            <MapView activeRequest={activeRequest} />
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">My Rescue Requests</h2>
              <Button variant="outline" size="sm" onClick={fetchRequests} disabled={loadingRequests}>
                <RefreshCw className={`w-4 h-4 mr-1.5 ${loadingRequests ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            {loadingRequests ? (
              <Card>
                <CardContent className="p-8 flex items-center justify-center text-muted-foreground gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading rescue history...
                </CardContent>
              </Card>
            ) : requests.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  No rescue requests yet. Use the Request Help tab to dispatch assistance.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {requests.map((reqItem) => {
                  const statusMeta = STATUS_BADGE[reqItem.status];
                  return (
                    <Card key={reqItem.id}>
                      <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold">{reqItem.serviceName}</span>
                            <Badge variant="outline" className={statusMeta.className}>
                              {statusMeta.label}
                            </Badge>
                            {reqItem.priority === 'sos' && (
                              <Badge variant="destructive">SOS</Badge>
                            )}
                            <Badge variant="secondary">{reqItem.price}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5" />
                            {reqItem.location}
                          </p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date(reqItem.createdAt).toLocaleString()} • {reqItem.vehicleInfo}
                          </p>
                          {reqItem.providerName && (
                            <p className="text-xs text-foreground">
                              Helper: <strong>{reqItem.providerName}</strong> ({reqItem.providerPhone})
                            </p>
                          )}
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setActiveTab('tracking')}>
                          Track
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="assistant" className="max-w-2xl mx-auto">
            <ChatAssistant />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CustomerDashboard;
