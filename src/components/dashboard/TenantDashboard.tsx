import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { properties, interests } from '@/lib/backend';
import { Property, Interest } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Heart, Clock, CheckCircle, XCircle, Search, Eye } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ThreeDotsLoader } from '@/components/ui/three-dots-loader';

export function TenantDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [myInterests, setMyInterests] = useState<Interest[]>([]);
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [interestFilter, setInterestFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const loadData = async () => {
      if (!user) return;
      try {
        const [ints, props] = await Promise.all([
          interests.getByTenant(user.id),
          properties.getAll(),
        ]);
        setMyInterests(ints);
        setAllProperties(props);
      } catch (error) {
        console.error('Error loading tenant dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    // Load data initially
    loadData();

    // Set up auto-refresh every 10 seconds
    refreshIntervalRef.current = setInterval(loadData, 10000);

    // Clean up interval on unmount
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [user]);

  const getPropertyForInterest = (propertyId: string) =>
    allProperties.find((p) => p.id === propertyId);

  const getStatusBadge = (status: Interest['status']) => {
    switch (status) {
      case 'pending':
        return (
          <Badge variant="secondary">
            <Clock className="mr-1 h-3 w-3" />
            Pending
          </Badge>
        );
      case 'accepted':
        return (
          <Badge className="bg-primary">
            <CheckCircle className="mr-1 h-3 w-3" />
            Accepted
          </Badge>
        );
      case 'rejected':
        return (
          <Badge variant="destructive">
            <XCircle className="mr-1 h-3 w-3" />
            Rejected
          </Badge>
        );
    }
  };

  const handleInterestClick = (propertyId: string) => {
    navigate(`/property/${propertyId}`);
  };

  // Filter interests based on selected tab
  const filteredInterests = myInterests.filter(interest => {
    if (interestFilter === 'all') return true;
    return interest.status === interestFilter;
  });

  if (loading) {
    return <div className="py-10 text-center"><ThreeDotsLoader /></div>;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">TENANT DASHBOARD</h1>
        <p className="text-muted-foreground">
          Track your property interests and messages
        </p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <Card className="border-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Heart className="h-4 w-4" />
              TOTAL INTERESTS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{myInterests.length}</p>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Clock className="h-4 w-4" />
              PENDING
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {myInterests.filter((i) => i.status === 'pending').length}
            </p>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <CheckCircle className="h-4 w-4" />
              ACCEPTED
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {myInterests.filter((i) => i.status === 'accepted').length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* My Interests with Filters */}
      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">MY INTERESTS</h2>
          <Tabs defaultValue="all" className="w-80" onValueChange={(value) => setInterestFilter(value as any)}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending</TabsTrigger>
              <TabsTrigger value="accepted">Accepted</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        
        {filteredInterests.length === 0 ? (
          <Card className="border-2">
            <CardContent className="py-10 text-center">
              <Heart className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-lg font-medium">No interests found</p>
              <p className="text-muted-foreground">
                {interestFilter === 'all' 
                  ? 'Browse listings and show interest in properties you like.' 
                  : interestFilter === 'pending'
                  ? 'No pending interests found.'
                  : interestFilter === 'accepted'
                  ? 'No accepted interests found.'
                  : 'No rejected interests found.'}
              </p>
              {interestFilter === 'all' && (
                <Button className="mt-4" asChild>
                  <Link to="/listings">
                    <Search className="mr-2 h-4 w-4" />
                    Browse Listings
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredInterests.map((interest) => {
              const property = getPropertyForInterest(interest.propertyId);
              return (
                <Card 
                  key={interest.id} 
                  className="border-2 cursor-pointer hover:border-primary transition-colors"
                  onClick={() => handleInterestClick(interest.propertyId)}
                >
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-4">
                      {property && (
                        <div className="h-20 w-20 overflow-hidden border-2 border-border">
                          <img
                            src={property.images[0]}
                            alt={property.title}
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              // Fallback for broken images
                              const target = e.target as HTMLImageElement;
                              target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=200&auto=format&fit=crop';
                            }}
                          />
                        </div>
                      )}
                      <div>
                        <p className="font-bold">
                          {property?.title || 'Property'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {property?.city} • ${property?.price.toLocaleString()}
                          /mo
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Sent on{' '}
                          {new Date(interest.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {getStatusBadge(interest.status)}
                      {interest.status === 'accepted' && (
                        <Button size="sm" asChild>
                          <Link to="/messages">View Chat</Link>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 text-xl font-bold">QUICK ACTIONS</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-2 transition-all hover:shadow-md">
            <Link to="/listings">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center bg-secondary">
                  <Search className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-bold">Browse Listings</p>
                  <p className="text-sm text-muted-foreground">
                    Find your perfect rental
                  </p>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="border-2 transition-all hover:shadow-md">
            <Link to="/messages">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center bg-secondary">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-bold">View Messages</p>
                  <p className="text-sm text-muted-foreground">
                    Chat with property owners
                  </p>
                </div>
              </CardContent>
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}