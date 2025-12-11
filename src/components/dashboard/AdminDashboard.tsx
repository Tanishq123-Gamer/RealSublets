import { useState, useEffect } from 'react';
import { properties, reports } from '@/lib/backend';
import { Property, User } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { UserDetailsDialog } from './UserDetailsDialog';
import { PropertyDetailView } from './PropertyDetailView'; // Import the new component
import {
  Users,
  Building2,
  Clock,
  MessageSquare,
  CheckCircle,
  XCircle,
  MapPin,
  Eye,
} from 'lucide-react';
import { ThreeDotsLoader } from '@/components/ui/three-dots-loader';

export function AdminDashboard() {
  const { toast } = useToast();
  const [pendingProperties, setPendingProperties] = useState<Property[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProperties: 0,
    pendingVerifications: 0,
    activeChats: 0,
    totalTenants: 0,
    totalOwners: 0,
    placedTenants: 0,
  });
  const [loading, setLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null); // New state for property detail view

  const loadData = async () => {
    const [pending, statsData, allUsers] = await Promise.all([
      properties.getPendingVerification(),
      reports.getStats(),
      reports.getAllUsers(),
    ]);
    setPendingProperties(pending);
    setStats(statsData);
    setUsers(allUsers);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleVerify = async (propertyId: string, approve: boolean) => {
    await properties.updateVerificationStatus(
      propertyId,
      approve ? 'approved' : 'rejected'
    );
    toast({
      title: approve ? 'Property Approved' : 'Property Rejected',
      description: `The property has been ${approve ? 'verified' : 'rejected'}.`,
    });
    loadData();
  };

  const handleViewUser = (userId: string) => {
    setSelectedUserId(userId);
    setShowUserDetails(true);
  };

  const handleUserUpdate = (updatedUser: User) => {
    // Update the user in the users list
    setUsers(prevUsers => 
      prevUsers.map(user => 
        user.id === updatedUser.id ? updatedUser : user
      )
    );
    
    // Reload stats to reflect any changes
    loadData();
  };

  const handleViewProperty = (propertyId: string) => {
    setSelectedPropertyId(propertyId);
  };

  const handlePropertyDelete = (propertyId: string) => {
    // Remove the deleted property from the pending list
    setPendingProperties(prev => prev.filter(prop => prop.id !== propertyId));
    // Go back to the main dashboard view
    setSelectedPropertyId(null);
    // Reload data to update stats
    loadData();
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
      <div className="py-10 text-center">
        <ThreeDotsLoader />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold">ADMIN DASHBOARD</h1>
        <p className="text-muted-foreground">
          Manage property verifications and view reports
        </p>
      </div>

      {/* Stats Grid */}
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card className="border-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Users className="h-4 w-4" />
              TOTAL USERS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.totalUsers}</p>
            <p className="text-sm text-muted-foreground">
              {stats.totalTenants} tenants, {stats.totalOwners} owners
            </p>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Building2 className="h-4 w-4" />
              PROPERTIES
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.totalProperties}</p>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Clock className="h-4 w-4" />
              PENDING VERIFICATIONS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.pendingVerifications}</p>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <MessageSquare className="h-4 w-4" />
              ACTIVE CHATS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.activeChats}</p>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <CheckCircle className="h-4 w-4" />
              PLACED TENANTS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.placedTenants}</p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Verifications */}
      <div className="mb-8">
        <h2 className="mb-4 text-xl font-bold">PENDING VERIFICATIONS</h2>
        {pendingProperties.length === 0 ? (
          <Card className="border-2">
            <CardContent className="py-10 text-center">
              <CheckCircle className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
              <p className="text-lg font-medium">All caught up!</p>
              <p className="text-muted-foreground">
                No properties pending verification.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {pendingProperties.map((property) => (
              <Card key={property.id} className="border-2">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="h-24 w-24 flex-shrink-0 overflow-hidden border-2 border-border">
                      <img
                        src={property.images[0]}
                        alt={property.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="mb-2 flex items-start justify-between">
                        <div>
                          <h3 className="font-bold">{property.title}</h3>
                          <p className="flex items-center gap-1 text-sm text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {property.address}, {property.city}
                          </p>
                        </div>
                        <Badge variant="secondary">
                          ${property.price.toLocaleString()}/mo
                        </Badge>
                      </div>
                      <p className="mb-3 line-clamp-2 text-sm text-muted-foreground">
                        {property.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <p className="text-sm">
                          Listed by:{' '}
                          <span className="font-medium">{property.ownerName}</span>
                        </p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleVerify(property.id, true)}
                          >
                            <CheckCircle className="mr-1 h-4 w-4" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleVerify(property.id, false)}
                          >
                            <XCircle className="mr-1 h-4 w-4" />
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleViewProperty(property.id)} // Add view button
                          >
                            <Eye className="mr-1 h-4 w-4" />
                            View
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* User Management */}
      <div className="mb-8">
        <h2 className="mb-4 text-xl font-bold">USER MANAGEMENT</h2>
        <Card className="border-2">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                      User
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                      Role
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                      Member Since
                    </th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-border last:border-0">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge className="capitalize">{user.role}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        {user.verified ? (
                          <Badge className="bg-green-500">
                            <CheckCircle className="mr-1 h-3 w-3" />
                            Verified
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <XCircle className="mr-1 h-3 w-3" />
                            Not Verified
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewUser(user.id)}
                        >
                          <Eye className="mr-1 h-4 w-4" />
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reports Overview */}
      <div>
        <h2 className="mb-4 text-xl font-bold">REPORTS OVERVIEW</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-lg">User Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span>Tenants</span>
                  <span className="font-bold">{stats.totalTenants}</span>
                </div>
                <div className="h-2 bg-secondary">
                  <div
                    className="h-full bg-primary"
                    style={{
                      width: `${
                        (stats.totalTenants / stats.totalUsers) * 100
                      }%`,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span>Property Owners</span>
                  <span className="font-bold">{stats.totalOwners}</span>
                </div>
                <div className="h-2 bg-secondary">
                  <div
                    className="h-full bg-primary"
                    style={{
                      width: `${
                        (stats.totalOwners / stats.totalUsers) * 100
                      }%`,
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-lg">Platform Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span>Total Properties</span>
                  <span className="font-bold">{stats.totalProperties}</span>
                </div>
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span>Verified Properties</span>
                  <span className="font-bold">
                    {stats.totalProperties - stats.pendingVerifications}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Active Conversations</span>
                  <span className="font-bold">{stats.activeChats}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <UserDetailsDialog
        userId={selectedUserId}
        open={showUserDetails}
        onOpenChange={setShowUserDetails}
        onUserUpdate={handleUserUpdate}
      />
    </div>
  );
}