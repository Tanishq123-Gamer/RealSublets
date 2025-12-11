import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { properties, interests } from '@/lib/backend';
import { Property, Interest } from '@/lib/types';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import {
  ArrowLeft,
  Bed,
  Bath,
  Square,
  MapPin,
  CheckCircle,
  User,
  Heart,
} from 'lucide-react';
import { ThreeDotsLoader } from '@/components/ui/three-dots-loader';

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [showingInterest, setShowingInterest] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [userInterest, setUserInterest] = useState<Interest | null>(null);
  const [checkingInterest, setCheckingInterest] = useState(true);

  // Function to determine tier based on account and listing verification status
  const getTierInfo = (property: Property, ownerVerified: boolean) => {
    if (property.verified && ownerVerified) {
      return { 
        name: 'GOLD', 
        color: 'bg-yellow-500', 
        textColor: 'text-yellow-500',
        description: 'Account + Listing Verified'
      };
    } else if (!property.verified && ownerVerified) {
      return { 
        name: 'SILVER', // Silver when owner verified but property not verified
        color: 'bg-gray-300', // Silver color
        textColor: 'text-gray-500',
        description: 'Listing not verified, Account verified'
      };
    } else {
      return { 
        name: 'BRONZE', 
        color: 'bg-amber-800', 
        textColor: 'text-amber-800',
        description: 'Account + Listing not verified'
      };
    }
  };

  useEffect(() => {
    const loadProperty = async () => {
      if (!id) return;
      const data = await properties.getById(id);
      
      // Ensure images is an array
      if (data && typeof data.images === 'string') {
        try {
          data.images = JSON.parse(data.images);
        } catch (e) {
          data.images = [];
        }
      } else if (!data || !Array.isArray(data.images)) {
        data.images = [];
      }
      
      setProperty(data);
      setLoading(false);
    };
    loadProperty();
  }, [id]);

  // Check if user has already shown interest in this property
  useEffect(() => {
    const checkUserInterest = async () => {
      if (!user || !id || user.role !== 'tenant') {
        setCheckingInterest(false);
        return;
      }

      try {
        const userInterests = await interests.getByTenant(user.id);
        const interest = userInterests.find(i => i.propertyId === id);
        setUserInterest(interest || null);
      } catch (error) {
        console.error('Error checking user interest:', error);
      } finally {
        setCheckingInterest(false);
      }
    };

    checkUserInterest();
  }, [user, id]);

  const handleShowInterest = async () => {
    if (!user) {
      toast({
        title: 'Login Required',
        description: 'Please login to show interest in this property.',
        variant: 'destructive',
      });
      navigate('/auth');
      return;
    }

    // Check if user is verified
    if (!user.verified) {
      toast({
        title: 'Email Verification Required',
        description: 'Please verify your email before showing interest in properties.',
        variant: 'destructive',
      });
      navigate('/verify-otp');
      return;
    }

    if (user.role !== 'tenant') {
      toast({
        title: 'Not Allowed',
        description: 'Only tenants can show interest in properties.',
        variant: 'destructive',
      });
      return;
    }

    if (!property) return;

    setShowingInterest(true);
    try {
      await interests.create(
        property.id,
        user.id,
        user.name,
        user.email,
        property.ownerId
      );
      toast({
        title: 'Interest Sent!',
        description: 'The property owner has been notified of your interest.',
      });
      // Update local state to reflect the new interest
      setUserInterest({} as Interest); // Set to any value to indicate interest was submitted
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to show interest in property.',
        variant: 'destructive',
      });
    } finally {
      setShowingInterest(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <ThreeDotsLoader />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <p className="text-lg font-medium">Property not found</p>
          <Link to="/listings" className="mt-4 inline-block underline">
            Back to Listings
          </Link>
        </div>
      </div>
    );
  }

  // Ensure images is always an array
  const images = Array.isArray(property.images) ? property.images : [];

  // Get tier information (we're assuming owner is verified for now since we don't have that data)
  // In a real implementation, we would fetch the owner's verification status
  const tierInfo = getTierInfo(property, true); // Placeholder - in reality we'd check owner's verified status

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <Link
          to="/listings"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Listings
        </Link>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Images */}
          <div>
            {images.length > 0 ? (
              <>
                <div className="mb-4 aspect-[4/3] overflow-hidden rounded-lg border-2 border-border">
                  <img
                    src={images[currentImageIndex]}
                    alt={property.title}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      // Fallback for broken main image
                      const target = e.target as HTMLImageElement;
                      target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop';
                    }}
                  />
                </div>
                
                {images.length > 1 && (
                  <div className="flex gap-2">
                    {images.map((img, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`aspect-square w-20 overflow-hidden border-2 ${
                          index === currentImageIndex
                            ? 'border-primary'
                            : 'border-border'
                        }`}
                      >
                        <img
                          src={img}
                          alt={`View ${index + 1}`}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            // Fallback for broken thumbnails
                            const target = e.target as HTMLImageElement;
                            target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=200&auto=format&fit=crop';
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="mb-4 aspect-[4/3] flex items-center justify-center border-2 border-border bg-secondary">
                <p className="text-muted-foreground">No images available</p>
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="mb-4 flex items-start justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <Badge className={`${tierInfo.color} text-white`}>
                    {tierInfo.name} TIER
                  </Badge>
                  {property.assignedToTenant && (
                    <Badge className="bg-red-500">
                      Occupied
                    </Badge>
                  )}
                  {property.verified && (
                    <Badge className="bg-primary">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      Verified Property
                    </Badge>
                  )}
                </div>
                <h1 className="text-3xl font-bold">{property.title}</h1>
              </div>
            </div>

            <div className="mb-4 flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-5 w-5" />
              <span>
                {property.address}, {property.city}
              </span>
            </div>

            <div className="mb-6 text-4xl font-bold">
              ${property.price.toLocaleString()}
              <span className="text-lg font-normal text-muted-foreground">
                /month
              </span>
            </div>

            <div className="mb-6 flex gap-6 border-y-2 border-border py-4">
              <div className="flex items-center gap-2">
                <Bed className="h-5 w-5" />
                <span className="font-medium">
                  {property.bedrooms || 'Studio'}
                </span>
                <span className="text-muted-foreground">Beds</span>
              </div>
              <div className="flex items-center gap-2">
                <Bath className="h-5 w-5" />
                <span className="font-medium">{property.bathrooms}</span>
                <span className="text-muted-foreground">Baths</span>
              </div>
              <div className="flex items-center gap-2">
                <Square className="h-5 w-5" />
                <span className="font-medium">{property.area}</span>
                <span className="text-muted-foreground">sqft</span>
              </div>
            </div>

            <div className="mb-6">
              <h2 className="mb-2 text-lg font-bold">DESCRIPTION</h2>
              <p className="text-muted-foreground">{property.description}</p>
            </div>

            <div className="mb-6 flex items-center gap-3 border-2 border-border p-4">
              <div className="flex h-12 w-12 items-center justify-center bg-secondary">
                <User className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Listed by</p>
                <p className="font-medium">
                  {property.ownerVerified 
                    ? property.ownerName.split(' ')[0] // Show only first name if owner is verified
                    : property.ownerName} {/* Show full name if owner is not verified */}
                </p>
              </div>
            </div>

            {user?.role === 'tenant' && (
              <Button 
                onClick={handleShowInterest} 
                disabled={showingInterest || checkingInterest || !!userInterest}
                className="w-full"
              >
                {showingInterest ? (
                  <>
                    <ThreeDotsLoader size="sm" className="mr-2" />
                    Processing...
                  </>
                ) : checkingInterest ? (
                    <>
                      <ThreeDotsLoader size="sm" className="mr-2" />
                      Checking...
                    </>
                  ) : userInterest ? (
                    <>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Marked as Interested
                    </>
                  ) : (
                    <>
                      <Heart className="mr-2 h-4 w-4" />
                      Show Interest
                    </>
                  )}
              </Button>
            )}

            {!user && (
              <Button size="lg" className="w-full" asChild>
                <Link to="/auth">Login to Show Interest</Link>
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}