import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Car, 
  Fuel, 
  Wrench, 
  Truck,
  MapPin,
  Clock,
  Shield,
  MessageCircle,
  Bell,
  Star
} from "lucide-react";
import heroImage from "@/assets/hero-rescue.jpg";

const serviceTypes = [
  { id: 'fuel', name: 'Fuel Delivery', icon: Fuel, price: '₹150' },
  { id: 'mechanic', name: 'Mechanic', icon: Wrench, price: '₹300' },
  { id: 'tow', name: 'Towing Service', icon: Truck, price: '₹500' },
  { id: 'tire', name: 'Tire Change', icon: Car, price: '₹200' },
  { id: 'battery', name: 'Battery Jump', icon: Car, price: '₹150' },
  { id: 'firstaid', name: 'First Aid', icon: Shield, price: '₹100' },
];

const Dashboard = () => {
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [userRole] = useState<'user' | 'provider' | 'admin'>('user');

  const handleServiceRequest = (serviceId: string) => {
    setSelectedService(serviceId);
    // Here we would integrate with the actual service request system
  };

  const handleSOS = () => {
    // SOS functionality - would send alerts to emergency contacts
    alert("SOS Alert sent to emergency contacts and nearby helpers!");
  };

  if (userRole === 'user') {
    return (
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <div 
          className="relative h-64 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-secondary/80" />
          <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4">
            <h1 className="text-4xl font-bold text-white mb-2">Rapid Rescue</h1>
            <p className="text-xl text-white/90 mb-4">On-demand vehicle help in Hyderabad</p>
            <Button variant="sos" size="lg" onClick={handleSOS}>
              <Shield className="w-5 h-5 mr-2" />
              SOS Emergency
            </Button>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {/* Service Selection */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">What do you need help with?</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {serviceTypes.map((service) => {
                const Icon = service.icon;
                return (
                  <Card 
                    key={service.id}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                      selectedService === service.id ? 'ring-2 ring-primary' : ''
                    }`}
                    onClick={() => handleServiceRequest(service.id)}
                  >
                    <CardHeader className="text-center pb-2">
                      <Icon className="w-8 h-8 mx-auto text-primary mb-2" />
                      <CardTitle className="text-sm">{service.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0 text-center">
                      <Badge variant="secondary">{service.price}</Badge>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-primary" />
                  Track Helper
                </CardTitle>
                <CardDescription>See your helper's live location</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="service" className="w-full">View on Map</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageCircle className="w-5 h-5 mr-2 text-secondary" />
                  AI Assistant
                </CardTitle>
                <CardDescription>Describe your issue for quick help</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full">Chat Now</Button>
              </CardContent>
            </Card>
          </div>

          {/* Recent Requests */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Fuel className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Fuel Delivery</p>
                      <p className="text-sm text-muted-foreground">Completed • 2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm">4.8</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Provider Dashboard would be rendered here
  // Admin Dashboard would be rendered here
  
  return null;
};

export default Dashboard;