import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  Car, 
  Fuel, 
  Wrench, 
  Truck, 
  MapPin, 
  MessageCircle,
  Star,
  Clock,
  Users,
  Phone
} from "lucide-react";
import heroImage from "@/assets/hero-rescue.jpg";
import MapView from "@/components/MapView";
import ChatAssistant from "@/components/ChatAssistant";

const Index = () => {
  const [currentView, setCurrentView] = useState<'home' | 'auth' | 'dashboard' | 'map' | 'chat'>('home');
  const [userRole, setUserRole] = useState<'user' | 'provider' | 'admin' | null>(null);

  const serviceTypes = [
    { id: 'fuel', name: 'Fuel Delivery', icon: Fuel, price: '₹150', time: '10-15 min' },
    { id: 'mechanic', name: 'Mechanic', icon: Wrench, price: '₹300', time: '20-30 min' },
    { id: 'tow', name: 'Towing Service', icon: Truck, price: '₹500', time: '15-25 min' },
    { id: 'tire', name: 'Tire Change', icon: Car, price: '₹200', time: '15-20 min' },
    { id: 'battery', name: 'Battery Jump', icon: Car, price: '₹150', time: '10-15 min' },
    { id: 'firstaid', name: 'First Aid', icon: Shield, price: '₹100', time: '5-10 min' },
  ];

  const handleServiceRequest = (serviceId: string) => {
    alert(`Requesting ${serviceTypes.find(s => s.id === serviceId)?.name}...`);
    setCurrentView('map');
  };

  const handleSOS = () => {
    alert("🚨 SOS Alert sent to emergency contacts and nearby helpers!");
  };

  const handleAuth = (role: 'user' | 'provider' | 'admin') => {
    setUserRole(role);
    setCurrentView('dashboard');
  };

  // Home/Landing Page
  if (currentView === 'home') {
    return (
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <div 
          className="relative h-screen bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-secondary/80" />
          <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4">
            <Badge variant="outline" className="mb-4 text-white border-white/50">
              Emergency Vehicle Assistance
            </Badge>
            <h1 className="text-6xl font-bold text-white mb-4">Rapid Rescue</h1>
            <p className="text-xl text-white/90 mb-8 max-w-2xl">
              On-demand vehicle help across Hyderabad. Fuel delivery, mechanics, towing, and emergency assistance - all just a tap away.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Button 
                variant="hero" 
                size="lg" 
                onClick={() => setCurrentView('auth')}
                className="text-lg px-8 py-4"
              >
                Get Help Now
              </Button>
              <Button 
                variant="sos" 
                size="lg" 
                onClick={handleSOS}
                className="text-lg px-8 py-4"
              >
                <Shield className="w-6 h-6 mr-2" />
                SOS Emergency
              </Button>
            </div>
            <div className="flex items-center space-x-6 text-white/80">
              <div className="flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                <span>24/7 Available</span>
              </div>
              <div className="flex items-center">
                <MapPin className="w-5 h-5 mr-2" />
                <span>All Hyderabad</span>
              </div>
              <div className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                <span>500+ Helpers</span>
              </div>
            </div>
          </div>
        </div>

        {/* Services Section */}
        <div className="container mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Our Services</h2>
            <p className="text-muted-foreground text-lg">Professional help when you need it most</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-16">
            {serviceTypes.map((service) => {
              const Icon = service.icon;
              return (
                <Card key={service.id} className="hover:shadow-lg transition-all duration-200 cursor-pointer group">
                  <CardHeader className="text-center pb-2">
                    <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <Icon className="w-8 h-8 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{service.name}</CardTitle>
                    <CardDescription>{service.time}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <Badge variant="secondary" className="text-lg px-4 py-1">{service.price}</Badge>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* CTA Section */}
          <div className="text-center bg-muted rounded-lg p-8">
            <h3 className="text-2xl font-bold mb-4">Ready to get help?</h3>
            <p className="text-muted-foreground mb-6">Join thousands of drivers who trust Rapid Rescue</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                variant="emergency" 
                size="lg"
                onClick={() => setCurrentView('auth')}
              >
                <Car className="w-5 h-5 mr-2" />
                I Need Help
              </Button>
              <Button 
                variant="service" 
                size="lg"
                onClick={() => setCurrentView('auth')}
              >
                <Wrench className="w-5 h-5 mr-2" />
                Become a Helper
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Auth View
  if (currentView === 'auth') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-primary">Join Rapid Rescue</CardTitle>
            <CardDescription>Choose how you want to participate</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              variant="emergency" 
              size="lg" 
              className="w-full justify-start"
              onClick={() => handleAuth('user')}
            >
              <Shield className="w-5 h-5 mr-3" />
              <div className="text-left">
                <div className="font-medium">I Need Help</div>
                <div className="text-sm opacity-90">Request emergency assistance</div>
              </div>
            </Button>
            
            <Button 
              variant="service" 
              size="lg" 
              className="w-full justify-start"
              onClick={() => handleAuth('provider')}
            >
              <Car className="w-5 h-5 mr-3" />
              <div className="text-left">
                <div className="font-medium">I Provide Help</div>
                <div className="text-sm opacity-90">Help drivers and earn money</div>
              </div>
            </Button>
            
            <Button 
              variant="outline" 
              size="lg" 
              className="w-full justify-start"
              onClick={() => handleAuth('admin')}
            >
              <Users className="w-5 h-5 mr-3" />
              <div className="text-left">
                <div className="font-medium">Admin Access</div>
                <div className="text-sm text-muted-foreground">Manage system operations</div>
              </div>
            </Button>

            <Button 
              variant="ghost" 
              className="w-full"
              onClick={() => setCurrentView('home')}
            >
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Dashboard View
  if (currentView === 'dashboard') {
    return (
      <div className="min-h-screen bg-background">
        {/* Header */}
        <div className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <h1 className="text-2xl font-bold text-primary">Rapid Rescue</h1>
                <Badge variant="outline">{userRole?.toUpperCase()}</Badge>
              </div>
              <div className="flex items-center space-x-4">
                <Button variant="outline" onClick={() => setCurrentView('chat')}>
                  <MessageCircle className="w-4 h-4 mr-2" />
                  AI Assistant
                </Button>
                <Button variant="ghost" onClick={() => setCurrentView('home')}>
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <Tabs defaultValue="services" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="services">Services</TabsTrigger>
              <TabsTrigger value="tracking">Live Tracking</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
            
            <TabsContent value="services" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">What do you need help with?</h2>
                <Button variant="sos" onClick={handleSOS}>
                  <Shield className="w-4 h-4 mr-2" />
                  SOS
                </Button>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {serviceTypes.map((service) => {
                  const Icon = service.icon;
                  return (
                    <Card 
                      key={service.id}
                      className="cursor-pointer hover:shadow-lg transition-all duration-200"
                      onClick={() => handleServiceRequest(service.id)}
                    >
                      <CardHeader className="text-center pb-2">
                        <Icon className="w-8 h-8 mx-auto text-primary mb-2" />
                        <CardTitle className="text-sm">{service.name}</CardTitle>
                        <CardDescription className="text-xs">{service.time}</CardDescription>
                      </CardHeader>
                      <CardContent className="pt-0 text-center">
                        <Badge variant="secondary">{service.price}</Badge>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>
            
            <TabsContent value="tracking">
              <MapView />
            </TabsContent>
            
            <TabsContent value="history" className="space-y-4">
              <h2 className="text-2xl font-bold">Recent Requests</h2>
              <div className="space-y-4">
                {[
                  { service: 'Fuel Delivery', status: 'Completed', time: '2 hours ago', rating: 4.8 },
                  { service: 'Tire Change', status: 'Completed', time: '1 day ago', rating: 5.0 },
                  { service: 'Battery Jump', status: 'Completed', time: '3 days ago', rating: 4.5 },
                ].map((request, index) => (
                  <Card key={index}>
                    <CardContent className="flex items-center justify-between p-4">
                      <div>
                        <p className="font-medium">{request.service}</p>
                        <p className="text-sm text-muted-foreground">{request.status} • {request.time}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm">{request.rating}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    );
  }

  // Map View
  if (currentView === 'map') {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => setCurrentView('dashboard')}>
                ← Back
              </Button>
              <h1 className="text-xl font-bold">Live Tracking</h1>
              <Badge variant="outline" className="text-success border-success">
                Helper En Route
              </Badge>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 py-6">
          <MapView />
        </div>
      </div>
    );
  }

  // Chat View
  if (currentView === 'chat') {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => setCurrentView('dashboard')}>
                ← Back
              </Button>
              <h1 className="text-xl font-bold">AI Assistant</h1>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 py-6 max-w-2xl">
          <ChatAssistant />
        </div>
      </div>
    );
  }

  return null;
};

export default Index;
