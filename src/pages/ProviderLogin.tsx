import Navbar from '@/components/Navbar';
import PortalAuthCard from '@/components/PortalAuthCard';

const ProviderLogin = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <PortalAuthCard role="provider" />
  </div>
);

export default ProviderLogin;
