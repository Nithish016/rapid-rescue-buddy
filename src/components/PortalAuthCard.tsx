import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/lib/api';
import { Car, KeyRound, Loader2, Shield, Sparkles, Wrench } from 'lucide-react';
import { toast } from 'sonner';

interface PortalAuthCardProps {
  role: UserRole;
}

const PORTAL_META: Record<
  UserRole,
  {
    title: string;
    subtitle: string;
    badge: string;
    demoEmail: string;
    demoPassword: string;
    demoLabel: string;
    redirectPath: string;
    otherPortalLabel: string;
    otherPortalPath: string;
    icon: typeof Car;
  }
> = {
  customer: {
    title: 'Customer Login',
    subtitle: 'Sign in with JWT security to request roadside rescue, SOS, and live tracking.',
    badge: 'Customer Portal',
    demoEmail: 'customer@rapidrescue.in',
    demoPassword: 'Customer@123',
    demoLabel: 'Fill Demo Customer',
    redirectPath: '/customer',
    otherPortalLabel: 'Are you a Service Provider? Go to Provider Login →',
    otherPortalPath: '/login/provider',
    icon: Car,
  },
  provider: {
    title: 'Service Provider Login',
    subtitle: 'Sign in with JWT security to accept rescue dispatches and update live job status.',
    badge: 'Provider Portal',
    demoEmail: 'provider@rapidrescue.in',
    demoPassword: 'Provider@123',
    demoLabel: 'Fill Demo Provider',
    redirectPath: '/provider',
    otherPortalLabel: 'Need roadside assistance? Go to Customer Login →',
    otherPortalPath: '/login/customer',
    icon: Wrench,
  },
};

const PortalAuthCard: React.FC<PortalAuthCardProps> = ({ role }) => {
  const meta = PORTAL_META[role];
  const Icon = meta.icon;
  const navigate = useNavigate();
  const { user, login, register } = useAuth();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [serviceArea, setServiceArea] = useState('Madhapur & Hitech City, Hyderabad');
  const [specialtiesText, setSpecialtiesText] = useState('Fuel Delivery, Mechanic, Battery Jump');

  useEffect(() => {
    if (user && user.role === role) {
      navigate(meta.redirectPath, { replace: true });
    }
  }, [user, role, meta.redirectPath, navigate]);

  const fillDemoCredentials = () => {
    setMode('login');
    setEmail(meta.demoEmail);
    setPassword(meta.demoPassword);
    setError(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const signedInUser = await login(email, password, role);
      toast.success(`Welcome back, ${signedInUser.name}! JWT session active.`);
      navigate(meta.redirectPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const specialties = specialtiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const createdUser = await register({
        name,
        email,
        phone,
        password,
        role,
        vehicleInfo,
        ...(role === 'provider' ? { serviceArea, specialties } : {}),
      });
      toast.success(`Account created for ${createdUser.name}! JWT token issued.`);
      navigate(meta.redirectPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-muted/30 flex items-center justify-center p-4 py-10">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Icon className="w-6 h-6" />
          </div>
          <div className="flex justify-center">
            <Badge variant={role === 'provider' ? 'secondary' : 'default'} className="gap-1">
              <KeyRound className="w-3 h-3" />
              {meta.badge} • JWT Auth
            </Badge>
          </div>
          <CardTitle className="text-2xl font-bold">{meta.title}</CardTitle>
          <CardDescription>{meta.subtitle}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="rounded-lg border bg-muted/50 p-3 flex items-center justify-between gap-2 text-xs">
            <div>
              <p className="font-medium text-foreground">Demo {role} account</p>
              <p className="text-muted-foreground">
                {meta.demoEmail} / {meta.demoPassword}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={fillDemoCredentials}>
              <Sparkles className="w-3.5 h-3.5 mr-1" />
              {meta.demoLabel}
            </Button>
          </div>

          <Tabs value={mode} onValueChange={(v) => { setMode(v as 'login' | 'signup'); setError(null); }}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Register</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="pt-2">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor={`${role}-login-email`}>Email</Label>
                  <Input
                    id={`${role}-login-email`}
                    type="email"
                    placeholder={meta.demoEmail}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`${role}-login-password`}>Password</Label>
                  <Input
                    id={`${role}-login-password`}
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  variant={role === 'provider' ? 'service' : 'hero'}
                  className="w-full"
                  disabled={submitting}
                >
                  {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Sign In to {role === 'provider' ? 'Provider Portal' : 'Customer Portal'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="pt-2">
              <form onSubmit={handleSignup} className="space-y-3.5">
                <div className="space-y-1.5">
                  <Label htmlFor={`${role}-signup-name`}>Full Name</Label>
                  <Input
                    id={`${role}-signup-name`}
                    placeholder={role === 'provider' ? 'Vikram Rao' : 'Aarav Sharma'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor={`${role}-signup-phone`}>Phone Number</Label>
                    <Input
                      id={`${role}-signup-phone`}
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`${role}-signup-vehicle`}>
                      {role === 'provider' ? 'Rescue Rig / Vehicle' : 'Vehicle Model & Plate'}
                    </Label>
                    <Input
                      id={`${role}-signup-vehicle`}
                      placeholder={role === 'provider' ? 'Bolero Tow Rig' : 'Hyundai i20 • TS09EA1234'}
                      value={vehicleInfo}
                      onChange={(e) => setVehicleInfo(e.target.value)}
                    />
                  </div>
                </div>

                {role === 'provider' && (
                  <>
                    <div className="space-y-1.5">
                      <Label htmlFor="provider-area">Service Area</Label>
                      <Input
                        id="provider-area"
                        placeholder="Madhapur, Hitech City, Gachibowli"
                        value={serviceArea}
                        onChange={(e) => setServiceArea(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="provider-specialties">Specialties (comma-separated)</Label>
                      <Input
                        id="provider-specialties"
                        placeholder="Fuel Delivery, Mechanic, Towing"
                        value={specialtiesText}
                        onChange={(e) => setSpecialtiesText(e.target.value)}
                      />
                    </div>
                  </>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor={`${role}-signup-email`}>Email</Label>
                  <Input
                    id={`${role}-signup-email`}
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`${role}-signup-password`}>Password</Label>
                  <Input
                    id={`${role}-signup-password`}
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  variant={role === 'provider' ? 'service' : 'hero'}
                  className="w-full"
                  disabled={submitting}
                >
                  {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Create {role === 'provider' ? 'Provider' : 'Customer'} Account
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="pt-2 border-t text-center space-y-2">
            <Link to={meta.otherPortalPath} className="text-sm text-primary hover:underline block">
              {meta.otherPortalLabel}
            </Link>
            <Link
              to="/customer-care"
              className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              <Shield className="w-3.5 h-3.5" />
              Need login help? Contact 24/7 Customer Care
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PortalAuthCard;
