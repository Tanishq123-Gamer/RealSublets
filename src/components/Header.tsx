import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Home, LogOut, User, MessageSquare, Building2, LayoutDashboard } from 'lucide-react';
import { useEffect, useState } from 'react';
import { messages } from '@/lib/backend';
import { Badge } from '@/components/ui/badge';

export function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Fetch unread message count
  useEffect(() => {
    const fetchUnreadCount = async () => {
      if (!user) return;
      
      try {
        const count = await messages.getUnreadCount();
        setUnreadCount(count);
      } catch (error) {
        console.error('Error fetching unread count:', error);
      }
    };

    fetchUnreadCount();

    // Set up interval to refresh unread count
    const interval = setInterval(fetchUnreadCount, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [user]);

  return (
    <header className="border-b-2 border-border bg-background">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Building2 className="h-8 w-8" />
            <span className="text-xl font-bold tracking-tight">RENTCONNECT</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <Link to="/listings" className="font-medium hover:underline">
              Listings
            </Link>
            {user && (
              <>
                <Link to="/dashboard" className="font-medium hover:underline">
                  Dashboard
                </Link>
                <Link to="/messages" className="font-medium hover:underline relative">
                  Messages
                  {unreadCount > 0 && (
                    <Badge className="absolute -right-2 -top-2 h-5 w-5 justify-center rounded-full p-0 text-xs">
                      {unreadCount}
                    </Badge>
                  )}
                </Link>
                <Link to="/profile" className="font-medium hover:underline">
                  Profile
                </Link>
              </>
            )}
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="hidden items-center gap-2 border-2 border-border px-3 py-1.5 md:flex">
                  <User className="h-4 w-4" />
                  <span className="text-sm font-medium">{user.name}</span>
                  <span className="bg-primary px-2 py-0.5 text-xs font-bold uppercase text-primary-foreground">
                    {user.role}
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" asChild>
                  <Link to="/auth">Login</Link>
                </Button>
                <Button asChild>
                  <Link to="/auth?mode=register">Register</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}