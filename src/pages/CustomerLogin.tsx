import Navbar from '@/components/Navbar';
import PortalAuthCard from '@/components/PortalAuthCard';

const CustomerLogin = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <PortalAuthCard role="customer" />
  </div>
);

export default CustomerLogin;
