import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Navigation, Clock, Phone } from "lucide-react";
import type { ServiceRequest } from "@/lib/api";
import { toast } from "sonner";

interface MapViewProps {
  activeRequest?: ServiceRequest | null;
}

const MapView = ({ activeRequest }: MapViewProps) => {
  const [eta, setEta] = useState(12);

  const helperName = activeRequest?.providerName || "Rajesh Kumar";
  const helperVehicle = activeRequest?.providerVehicle || "Mahindra Bolero Rescue Rig";
  const helperPhone = activeRequest?.providerPhone || "+91 98480 11223";
  const statusLabel =
    activeRequest?.status === "pending"
      ? "Dispatching Nearby Helper"
      : activeRequest?.status === "accepted"
      ? "Helper Assigned"
      : activeRequest?.status === "en_route"
      ? "En Route to You"
      : activeRequest?.status === "completed"
      ? "Completed"
      : "On the way";

  useEffect(() => {
    const interval = setInterval(() => {
      setEta((prev) => Math.max(1, prev - 1));
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-primary" />
              Live Tracking {activeRequest ? `• ${activeRequest.serviceName}` : ""}
            </span>
            {activeRequest && (
              <Badge variant={activeRequest.priority === "sos" ? "destructive" : "outline"}>
                {activeRequest.priority === "sos" ? "SOS PRIORITY" : activeRequest.status.replace("_", " ").toUpperCase()}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative bg-muted h-64 rounded-lg overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100">
              <div className="absolute top-8 left-4 right-8 h-1 bg-gray-400"></div>
              <div className="absolute top-16 left-12 right-4 h-1 bg-gray-400"></div>
              <div className="absolute left-8 top-4 bottom-4 w-1 bg-gray-400"></div>
              <div className="absolute left-16 top-12 bottom-8 w-1 bg-gray-400"></div>

              <div className="absolute top-12 left-12 w-3 h-3 bg-secondary rounded-full border-2 border-white shadow-lg">
                <div className="absolute -top-1 -left-1 w-5 h-5 bg-secondary/30 rounded-full animate-ping"></div>
              </div>

              <div className="absolute top-28 left-40 w-3 h-3 bg-primary rounded-full border-2 border-white shadow-lg">
                <div className="absolute -top-1 -left-1 w-5 h-5 bg-primary/30 rounded-full animate-ping"></div>
              </div>

              <svg className="absolute inset-0 w-full h-full">
                <path
                  d="M 52 52 Q 110 85 164 116"
                  stroke="rgb(59 130 246)"
                  strokeWidth="3"
                  strokeDasharray="5,5"
                  fill="none"
                  className="animate-pulse"
                />
              </svg>
            </div>

            <div className="absolute top-2 left-2 bg-white/95 px-2.5 py-1 rounded text-xs font-medium shadow-sm">
              {activeRequest?.location || "Your Location (Hyderabad)"}
            </div>
            <div className="absolute bottom-3 right-3 bg-white/95 px-2.5 py-1 rounded text-xs font-medium shadow-sm">
              {activeRequest?.status === "pending" ? "Scanning 500+ Helpers..." : `Helper: ${helperName}`}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{activeRequest?.status === "pending" ? "Dispatch Queue" : "Assigned Helper"}</span>
            <Badge variant="outline" className="text-success border-success">
              {statusLabel}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">
                {activeRequest?.status === "pending" ? "Matching nearest certified unit..." : helperName}
              </p>
              <p className="text-sm text-muted-foreground">{helperVehicle}</p>
              <div className="flex items-center mt-1">
                <span className="text-yellow-500">★</span>
                <span className="text-sm ml-1">4.9</span>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center justify-end text-primary mb-2">
                <Clock className="w-4 h-4 mr-1" />
                <span className="font-medium">{eta} min</span>
              </div>
              <Button variant="outline" size="sm" asChild>
                <a href={`tel:${helperPhone.replace(/\s+/g, "")}`}>
                  <Phone className="w-4 h-4 mr-1" />
                  Call
                </a>
              </Button>
            </div>
          </div>

          <div className="flex space-x-2">
            <Button
              variant="service"
              className="flex-1"
              onClick={() => toast.success("Live GPS coordinates shared with assigned rescue unit.")}
            >
              <Navigation className="w-4 h-4 mr-2" />
              Share Location
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => toast.info(`Message sent to ${helperName}: Please call on arrival.`)}
            >
              Quick Ping
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MapView;
