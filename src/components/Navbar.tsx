import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { Shield, Car, Headphones, LogOut, UserCheck, Wrench } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-primary">
            <Shield className="w-6 h-6" />
            <span>Rapid Rescue</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Button variant={isActive('/') ? 'secondary' : 'ghost'} size="sm" asChild>
              <Link to="/">Home</Link>
            </Button>

            {user?.role === 'customer' && (
              <Button variant={isActive('/customer') ? 'secondary' : 'ghost'} size="sm" asChild>
                <Link to="/customer">Customer Dashboard</Link>
              </Button>
            )}

            {user?.role === 'provider' && (
              <Button variant={isActive('/provider') ? 'secondary' : 'ghost'} size="sm" asChild>
                <Link to="/provider">Provider Portal</Link>
              </Button>
            )}

            <Button variant={isActive('/customer-care') ? 'secondary' : 'ghost'} size="sm" asChild>
              <Link to="/customer-care" className="flex items-center gap-1.5">
                <Headphones className="w-4 h-4" />
                Customer Care
              </Link>
            </Button>
          </nav>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="ghost" size="sm" className="md:hidden" asChild>
            <Link to="/customer-care">
              <Headphones className="w-4 h-4 mr-1" />
              Care
            </Link>
          </Button>

          {user ? (
            <>
              <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-muted text-sm">
                <UserCheck className="w-4 h-4 text-success" />
                <span className="font-medium">{user.name}</span>
                <Badge variant={user.role === 'provider' ? 'secondary' : 'default'} className="text-[11px]">
                  {user.role === 'provider' ? 'Service Provider' : 'Customer'}
                </Badge>
              </div>
              <Button
                variant="outline"
                size="sm"
                asChild
              >
                <Link to={user.role === 'provider' ? '/provider' : '/customer'}>
                  Dashboard
                </Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-1" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant={isActive('/login/customer') ? 'default' : 'outline'} size="sm" asChild>
                <Link to="/login/customer" className="flex items-center gap-1.5">
                  <Car className="w-4 h-4" />
                  Customer Login
                </Link>
              </Button>
              <Button variant={isActive('/login/provider') ? 'service' : 'secondary'} size="sm" asChild>
                <Link to="/login/provider" className="flex items-center gap-1.5">
                  <Wrench className="w-4 h-4" />
                  Provider Login
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
