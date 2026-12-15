import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Car,
  Fuel,
  Wrench,
  Truck,
  MapPin,
  Clock,
  Users,
  Headphones,
  KeyRound,
} from "lucide-react";
import heroImage from "@/assets/hero-rescue.jpg";
import { toast } from "sonner";

const SERVICE_TYPES = [
  { id: "fuel", name: "Fuel Delivery", icon: Fuel, price: "₹150", time: "10-15 min" },
  { id: "mechanic", name: "Mechanic", icon: Wrench, price: "₹300", time: "20-30 min" },
  { id: "tow", name: "Towing Service", icon: Truck, price: "₹500", time: "15-25 min" },
  { id: "tire", name: "Tire Change", icon: Car, price: "₹200", time: "15-20 min" },
  { id: "battery", name: "Battery Jump", icon: Car, price: "₹150", time: "10-15 min" },
  { id: "firstaid", name: "First Aid", icon: Shield, price: "₹100", time: "5-10 min" },
];

const Index = () => {
  const { user } = useAuth();

  const handleSOS = () => {
    toast.error("🚨 SOS Emergency Hotline: Call 1800-108-9911 or sign in to dispatch GPS-tracked SOS!");
  };

  const customerHref = user?.role === "customer" ? "/customer" : "/login/customer";
  const providerHref = user?.role === "provider" ? "/provider" : "/login/provider";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <div
        className="relative min-h-[82vh] bg-cover bg-center flex items-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-secondary/85" />
        <div className="relative z-10 container mx-auto flex flex-col items-center justify-center text-center px-4 py-16">
          <Badge variant="outline" className="mb-4 text-white border-white/50 gap-1.5">
            <KeyRound className="w-3.5 h-3.5" />
            Emergency Vehicle Assistance • JWT Secured Portals
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">Rapid Rescue</h1>
          <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl">
            On-demand vehicle help across Hyderabad. Fuel delivery, mechanics, towing, and 24/7 customer care — all just a tap away.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-4 mb-8">
            <Button variant="hero" size="lg" className="text-base px-7 py-6" asChild>
              <Link to={customerHref}>
                <Car className="w-5 h-5 mr-2" />
                {user?.role === "customer" ? "Open Customer Dashboard" : "Customer Login"}
              </Link>
            </Button>
            <Button variant="service" size="lg" className="text-base px-7 py-6" asChild>
              <Link to={providerHref}>
                <Wrench className="w-5 h-5 mr-2" />
                {user?.role === "provider" ? "Open Provider Portal" : "Service Provider Login"}
              </Link>
            </Button>
            <Button variant="sos" size="lg" onClick={handleSOS} className="text-base px-7 py-6">
              <Shield className="w-5 h-5 mr-2" />
              SOS Emergency
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-white/85 text-sm">
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              <span>24/7 Available</span>
            </div>
            <div className="flex items-center">
              <MapPin className="w-4 h-4 mr-2" />
              <span>All Hyderabad</span>
            </div>
            <div className="flex items-center">
              <Users className="w-4 h-4 mr-2" />
              <span>500+ Certified Providers</span>
            </div>
            <Link to="/customer-care" className="flex items-center hover:underline text-white">
              <Headphones className="w-4 h-4 mr-2" />
              <span>24/7 Customer Care</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Services Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">Our Services</h2>
          <p className="text-muted-foreground text-lg">Professional roadside rescue when you need it most</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-16">
          {SERVICE_TYPES.map((service) => {
            const Icon = service.icon;
            return (
              <Link key={service.id} to={customerHref}>
                <Card className="h-full hover:shadow-lg transition-all duration-200 cursor-pointer group">
                  <CardHeader className="text-center pb-2">
                    <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <Icon className="w-8 h-8 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{service.name}</CardTitle>
                    <CardDescription>{service.time}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <Badge variant="secondary" className="text-base px-4 py-1">
                      {service.price}
                    </Badge>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Portals & Customer Care Section */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Car className="w-5 h-5 text-primary" />
                For Customers
              </CardTitle>
              <CardDescription>
                JWT-authenticated access to SOS alerts, rescue booking, live map tracking, and AI triage.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="emergency" className="w-full" asChild>
                <Link to={customerHref}>Customer Portal</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="w-5 h-5 text-secondary" />
                For Service Providers
              </CardTitle>
              <CardDescription>
                Accept nearby rescue jobs, update dispatch status in real time, and manage availability.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="service" className="w-full" asChild>
                <Link to={providerHref}>Service Provider Portal</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Headphones className="w-5 h-5 text-primary" />
                24/7 Customer Care
              </CardTitle>
              <CardDescription>
                Dedicated support tickets, toll-free emergency helpline, FAQs, and live AI care.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" asChild>
                <Link to="/customer-care">Open Customer Care</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
