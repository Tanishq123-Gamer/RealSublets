import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { properties, interests } from '@/lib/backend';
import { Property, Interest } from '@/lib/types';
import { PropertyCard } from '@/components/PropertyCard';
import { PropertyDetailView } from '@/components/dashboard/PropertyDetailView';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Building2, Users, Heart, Clock, CheckCircle, XCircle, Plus, Eye } from 'lucide-react';
import { AddPropertyDialog } from './AddPropertyDialog';
import { ThreeDotsLoader } from '@/components/ui/three-dots-loader';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

export function OwnerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [myProperties, setMyProperties] = useState<Property[]>([]);
  const [myInterests, setMyInterests] = useState<Interest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [propertyFilter, setPropertyFilter] = useState<'all' | 'active' | 'completed' | 'failed'>('all');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const loadData = async () => {
    if (!user) return;
    try {
      const [props, ints] = await Promise.all([
        properties.getByOwner(user.id),
        interests.getByOwner(user.id),
      ]);
      setMyProperties(props);
      setMyInterests(ints.filter((i) => i.status === 'pending'));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load dashboard data. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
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

  const handleAcceptInterest = async (interestId: string) => {
    const chat = await interests.accept(interestId);
    if (chat) {
      toast({
        title: 'Interest Accepted',
        description: 'A chat has been created with the tenant.',
      });
      loadData();
    }
  };

  const handleRejectInterest = async (interestId: string) => {
    await interests.reject(interestId);
    toast({
      title: 'Interest Rejected',
      description: 'The tenant has been notified.',
    });
    loadData();
  };

  const handlePropertyAdded = () => {
    loadData();
    setShowAddProperty(false);
  };

  // Filter properties based on selected tab
  const filteredProperties = myProperties.filter(property => {
    if (propertyFilter === 'all') return true;
    if (propertyFilter === 'active') return property.verificationStatus === 'approved';
    if (propertyFilter === 'completed') return property.verificationStatus === 'approved';
    if (propertyFilter === 'failed') return property.verificationStatus === 'rejected';
    return true;
  });

  const handlePropertyDelete = async (propertyId: string) => {
    try {
      await properties.deleteProperty(propertyId);
      setMyProperties(myProperties.filter((p) => p.id !== propertyId));
      toast({
        title: 'Success',
        description: 'Property deleted successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete property',
        variant: 'destructive',
      });
    }
  };

  // If a property is selected, show the detail view
  if (selectedPropertyId) {
    return (
      <PropertyDetailView 
        propertyId={selectedPropertyId} 
        onBack={() => setSelectedPropertyId(null)}
        onDelete={handlePropertyDelete}
      />
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-20 text-center">
          <ThreeDotsLoader />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">OWNER DASHBOARD</h1>
          <p className="text-muted-foreground">
            Manage your properties and tenant interests
          </p>
        </div>
        <Button onClick={() => setShowAddProperty(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Property
        </Button>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <Card className="border-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Building2 className="h-4 w-4" />
              MY PROPERTIES
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{myProperties.length}</p>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <CheckCircle className="h-4 w-4" />
              VERIFIED
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {myProperties.filter((p) => p.verified).length}
            </p>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Users className="h-4 w-4" />
              PENDING INTERESTS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{myInterests.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Interests */}
      {myInterests.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-4 text-xl font-bold">PENDING INTERESTS</h2>
          <div className="space-y-4">
            {myInterests.map((interest) => {
              const property = myProperties.find(
                (p) => p.id === interest.propertyId
              );
              return (
                <Card key={interest.id} className="border-2">
                  <CardContent className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-medium">{interest.tenantName}</p>
                      <p className="text-sm text-muted-foreground">
                        {interest.tenantEmail}
                      </p>
                      <p className="mt-1 text-sm">
                        Interested in:{' '}
                        <span className="font-medium">{property?.title}</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleAcceptInterest(interest.id)}
                      >
                        <CheckCircle className="mr-1 h-4 w-4" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRejectInterest(interest.id)}
                      >
                        <XCircle className="mr-1 h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* My Properties with Filters */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">MY PROPERTIES</h2>
          <Tabs defaultValue="all" className="w-80" onValueChange={(value) => setPropertyFilter(value as any)}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="failed">Failed</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        
        {filteredProperties.length === 0 ? (
          <Card className="border-2">
            <CardContent className="py-10 text-center">
              <Building2 className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-lg font-medium">No properties found</p>
              <p className="text-muted-foreground">
                {propertyFilter === 'all' 
                  ? 'Add your first property to start receiving interest from tenants.' 
                  : propertyFilter === 'active'
                  ? 'No active properties found.'
                  : propertyFilter === 'completed'
                  ? 'No completed properties found.'
                  : 'No failed properties found.'}
              </p>
              {propertyFilter === 'all' && (
                <Button className="mt-4" onClick={() => setShowAddProperty(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Property
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                showStatus={true}
                showTier={true}
                onViewDetails={setSelectedPropertyId}
              />
            ))}
          </div>
        )}
      </div>

      <AddPropertyDialog
        open={showAddProperty}
        onOpenChange={setShowAddProperty}
        onPropertyAdded={handlePropertyAdded}
      />
    </div>
  );

}
