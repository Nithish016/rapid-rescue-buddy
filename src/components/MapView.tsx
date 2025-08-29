import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Navigation, Clock, Phone } from "lucide-react";

interface MapViewProps {
  requestId?: string;
  helperLocation?: { lat: number; lng: number };
  userLocation?: { lat: number; lng: number };
}

const MapView = ({ requestId, helperLocation, userLocation }: MapViewProps) => {
  const [eta, setEta] = useState(12);
  const [helperInfo] = useState({
    name: "Rajesh Kumar",
    rating: 4.8,
    vehicle: "Mahindra Bolero",
    phone: "+91 9876543210"
  });

  useEffect(() => {
    // Simulate ETA countdown
    const interval = setInterval(() => {
      setEta(prev => Math.max(0, prev - 1));
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      {/* Map Container */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MapPin className="w-5 h-5 mr-2 text-primary" />
            Live Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Simulated Map View */}
          <div className="relative bg-muted h-64 rounded-lg overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100">
              {/* Mock map with roads */}
              <div className="absolute top-8 left-4 right-8 h-1 bg-gray-400"></div>
              <div className="absolute top-16 left-12 right-4 h-1 bg-gray-400"></div>
              <div className="absolute left-8 top-4 bottom-4 w-1 bg-gray-400"></div>
              <div className="absolute left-16 top-12 bottom-8 w-1 bg-gray-400"></div>
              
              {/* User location (blue dot) */}
              <div className="absolute top-12 left-12 w-3 h-3 bg-secondary rounded-full border-2 border-white shadow-lg">
                <div className="absolute -top-1 -left-1 w-5 h-5 bg-secondary/30 rounded-full animate-ping"></div>
              </div>
              
              {/* Helper location (red dot) */}
              <div className="absolute top-20 left-20 w-3 h-3 bg-primary rounded-full border-2 border-white shadow-lg">
                <div className="absolute -top-1 -left-1 w-5 h-5 bg-primary/30 rounded-full animate-ping"></div>
              </div>

              {/* Route line */}
              <svg className="absolute inset-0 w-full h-full">
                <path
                  d="M 48 48 Q 64 64 80 80"
                  stroke="rgb(59 130 246)"
                  strokeWidth="3"
                  strokeDasharray="5,5"
                  fill="none"
                  className="animate-pulse"
                />
              </svg>
            </div>
            
            {/* Map Labels */}
            <div className="absolute top-2 left-2 bg-white/90 px-2 py-1 rounded text-xs font-medium">
              Your Location
            </div>
            <div className="absolute top-16 left-16 bg-white/90 px-2 py-1 rounded text-xs font-medium">
              Helper
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Helper Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Your Helper</span>
            <Badge variant="outline" className="text-success border-success">
              On the way
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{helperInfo.name}</p>
              <p className="text-sm text-muted-foreground">{helperInfo.vehicle}</p>
              <div className="flex items-center mt-1">
                <span className="text-yellow-500">★</span>
                <span className="text-sm ml-1">{helperInfo.rating}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center text-primary mb-2">
                <Clock className="w-4 h-4 mr-1" />
                <span className="font-medium">{eta} min</span>
              </div>
              <Button variant="outline" size="sm">
                <Phone className="w-4 h-4 mr-1" />
                Call
              </Button>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button variant="service" className="flex-1">
              <Navigation className="w-4 h-4 mr-2" />
              Share Location
            </Button>
            <Button variant="outline" className="flex-1">
              Message
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MapView;