import { useState, useEffect } from 'react';
import { properties, chats } from '@/lib/backend'; // Add chats import
import { Property, Chat } from '@/lib/types'; // Add Chat type
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  Bed,
  Bath,
  Square,
  MapPin,
  CheckCircle,
  XCircle,
  Trash2,
  ArrowLeft,
  User, // Add User icon
} from 'lucide-react';

interface PropertyDetailViewProps {
  propertyId: string;
  onBack: () => void;
  onDelete: (propertyId: string) => void;
}

export function PropertyDetailView({ propertyId, onBack, onDelete }: PropertyDetailViewProps) {
  const { toast } = useToast();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [propertyChats, setPropertyChats] = useState<Chat[]>([]); // Add state for property chats
  const [chatsLoading, setChatsLoading] = useState(true); // Add state for chats loading

  useEffect(() => {
    const loadProperty = async () => {
      try {
        const data = await properties.getById(propertyId);
        if (data) {
          setProperty(data);
        }
      } catch (error) {
        toast({
          title: 'Error',
          description: 'Failed to load property details',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    loadProperty();
  }, [propertyId, toast]);

  // Load chats for this property to check if it's assigned
  useEffect(() => {
    const loadPropertyChats = async () => {
      if (!propertyId) return;
      
      setChatsLoading(true);
      try {
        const chatData = await chats.getByPropertyId(propertyId);
        setPropertyChats(chatData);
      } catch (error) {
        console.error('Error loading property chats:', error);
      } finally {
        setChatsLoading(false);
      }
    };

    loadPropertyChats();
  }, [propertyId]);

  const handleDelete = async () => {
    if (!property) return;
    
    if (!window.confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      return;
    }

    setDeleting(true);
    try {
      const result = await properties.deleteProperty(property.id);
      if (result.success) {
        toast({
          title: 'Property Deleted',
          description: 'The property has been successfully deleted.',
        });
        onDelete(property.id);
      } else {
        throw new Error(result.error || 'Failed to delete property');
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete property',
        variant: 'destructive',
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-10">
        <div className="text-muted-foreground">Loading property details...</div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex flex-col items-center justify-center py-10">
        <div className="text-lg font-medium mb-2">Property not found</div>
        <Button onClick={onBack} variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>
    );
  }

  // Determine verification status badge
  const getStatusBadge = () => {
    if (property.verified) {
      return (
        <Badge className="bg-green-500">
          <CheckCircle className="mr-1 h-3 w-3" />
          Verified
        </Badge>
      );
    } else {
      return (
        <Badge variant="destructive">
          <XCircle className="mr-1 h-3 w-3" />
          {property.verificationStatus}
        </Badge>
      );
    }
  };

  // Find the assigned/finalized tenant
  const assignedChat = propertyChats.find(chat => chat.clientAccepted);
  const activeChat = propertyChats.find(chat => chat.status === 'active' && !chat.clientAccepted);

  return (
    <div>
      <div className="mb-6">
        <Button onClick={onBack} variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>

      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">{property.title}</h1>
          <div className="flex items-center gap-2">
            {getStatusBadge()}
            {property.assignedToTenant && (
              <Badge className="bg-red-500">
                Occupied
              </Badge>
            )}
            <span className="text-muted-foreground">
              Listed by {property.ownerName}
            </span>
          </div>
        </div>
        <Button
          variant="destructive"
          onClick={handleDelete}
          disabled={deleting}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          {deleting ? 'Deleting...' : 'Delete Property'}
        </Button>
      </div>

      {/* Assigned Tenant Information */}
      {(assignedChat || activeChat) && (
        <div className="mb-6 rounded-lg border-2 border-border bg-secondary/10 p-4">
          <h2 className="mb-3 text-lg font-bold">ASSIGNMENT STATUS</h2>
          {assignedChat ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{assignedChat.tenantName}</p>
                  <p className="text-sm text-muted-foreground">Assigned Tenant</p>
                </div>
              </div>
              <Badge className="bg-green-500">
                <CheckCircle className="mr-1 h-3 w-3" />
                Finalized
              </Badge>
            </div>
          ) : activeChat ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium">{activeChat.tenantName}</p>
                  <p className="text-sm text-muted-foreground">Interested Tenant</p>
                </div>
              </div>
              <Badge variant="secondary">In Progress</Badge>
            </div>
          ) : null}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Property Images */}
        <div>
          <div className="mb-4">
            <h2 className="text-xl font-bold mb-4">Images</h2>
            {property.images && property.images.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {property.images.map((image, index) => (
                  <div key={index} className="aspect-video overflow-hidden rounded-lg border-2 border-border">
                    <img
                      src={image}
                      alt={`${property.title} - Image ${index + 1}`}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop';
                      }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 border-2 border-dashed border-border rounded-lg">
                <span className="text-muted-foreground">No images available</span>
              </div>
            )}
          </div>
        </div>

        {/* Property Details */}
        <div>
          <h2 className="text-xl font-bold mb-4">Details</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium mb-1">Description</h3>
              <p className="text-muted-foreground">{property.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium mb-1">Location</h3>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{property.address}, {property.city}</span>
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-1">Price</h3>
                <p className="text-2xl font-bold">${property.price.toLocaleString()}/mo</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-y-2 border-border py-4">
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Bed className="h-5 w-5" />
                  <span className="font-medium">
                    {property.bedrooms || 'Studio'}
                  </span>
                </div>
                <span className="text-sm text-muted-foreground">Beds</span>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Bath className="h-5 w-5" />
                  <span className="font-medium">{property.bathrooms}</span>
                </div>
                <span className="text-sm text-muted-foreground">Baths</span>
              </div>
              
              <div className="text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Square className="h-5 w-5" />
                  <span className="font-medium">{property.area}</span>
                </div>
                <span className="text-sm text-muted-foreground">sqft</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium mb-1">Property ID</h3>
                <p className="text-muted-foreground font-mono text-sm">{property.id}</p>
              </div>
              
              <div>
                <h3 className="font-medium mb-1">Listed On</h3>
                <p className="text-muted-foreground">
                  {new Date(property.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}