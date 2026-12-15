import { useState } from 'react';
import Navbar from '@/components/Navbar';
import PortalAuthCard from '@/components/PortalAuthCard';
import { Button } from '@/components/ui/button';
import type { UserRole } from '@/lib/api';
import { Car, Wrench } from 'lucide-react';

const Auth = () => {
  const [role, setRole] = useState<UserRole>('customer');

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="bg-muted/30 pt-6 px-4 flex justify-center">
        <div className="inline-flex rounded-lg border bg-card p-1 gap-1 shadow-sm">
          <Button
            variant={role === 'customer' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setRole('customer')}
          >
            <Car className="w-4 h-4 mr-1.5" />
            Customer Portal
          </Button>
          <Button
            variant={role === 'provider' ? 'service' : 'ghost'}
            size="sm"
            onClick={() => setRole('provider')}
          >
            <Wrench className="w-4 h-4 mr-1.5" />
            Service Provider Portal
          </Button>
        </div>
      </div>
      <PortalAuthCard role={role} />
    </div>
  );
};

export default Auth;
