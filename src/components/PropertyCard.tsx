import { Link } from 'react-router-dom';
import { Property } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Bed, Bath, Square, MapPin, CheckCircle, Clock } from 'lucide-react';

interface PropertyCardProps {
  property: Property;
  showStatus?: boolean;
  showTier?: boolean; // New prop to control tier badge visibility
  onViewDetails?: (propertyId: string) => void; // Add callback for viewing details in dashboard
}

export function PropertyCard({ property, showStatus = false, showTier = true, onViewDetails }: PropertyCardProps) {
  // Ensure images is always an array
  const images = Array.isArray(property.images) ? property.images : [];
  const primaryImage = images.length > 0 ? images[0] : '';

  // Determine tier based on account and listing verification status
  // Use property.ownerVerified instead of userVerified prop
  const getTierInfo = () => {
    if (property.verified && property.ownerVerified) {
      return { 
        name: 'GOLD', 
        color: 'bg-yellow-500', 
        textColor: 'text-yellow-500',
        description: 'Account + Listing Verified'
      };
    } else if (!property.verified && property.ownerVerified) {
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

  const tierInfo = getTierInfo();

  // If onViewDetails is provided, use it instead of navigation
  if (onViewDetails) {
    return (
      <Card 
        className="group cursor-pointer overflow-hidden border-2 border-border transition-all hover:-translate-y-1 hover:shadow-md"
        onClick={() => onViewDetails(property.id)}
      >
        <CardHeader className="p-0">
          <div className="relative aspect-[4/3] overflow-hidden">
            {primaryImage ? (
              <img
                src={primaryImage}
                alt={property.title}
                className="h-full w-full object-cover transition-transform group-hover:scale-105"
                onError={(e) => {
                  // Fallback for broken images
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop';
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-secondary">
                <span className="text-muted-foreground">No image</span>
              </div>
            )}
            {showTier && (
              <div className="absolute left-2 top-2">
                <Badge className={`${tierInfo.color} text-white`}>
                  {tierInfo.name}
                </Badge>
              </div>
            )}
            <div className="absolute right-2 top-2 flex gap-1">
              {property.assignedToTenant && (
                <Badge className="bg-red-500">
                  Occupied
                </Badge>
              )}
              {showStatus && (
                <>
                  {property.verified ? (
                    <Badge className="bg-green-500">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      Verified
                    </Badge>
                  ) : (
                    <Badge variant="destructive">
                      <Clock className="mr-1 h-3 w-3" />
                      Pending
                    </Badge>
                  )}
                </>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="mb-2 flex items-start justify-between">
            <h3 className="font-bold leading-tight">{property.title}</h3>
            <span className="ml-2 whitespace-nowrap text-lg font-bold">
              ${property.price.toLocaleString()}/mo
            </span>
          </div>
          <div className="mb-3 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{property.city}</span>
          </div>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {property.description}
          </p>
        </CardContent>
        <CardFooter className="border-t-2 border-border p-4">
          <div className="flex w-full items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <Bed className="h-4 w-4" />
              <span>{property.bedrooms || 'Studio'}</span>
            </div>
            <div className="flex items-center gap-1">
              <Bath className="h-4 w-4" />
              <span>{property.bathrooms}</span>
            </div>
            <div className="flex items-center gap-1">
              <Square className="h-4 w-4" />
              <span>{property.area} sqft</span>
            </div>
          </div>
        </CardFooter>
      </Card>
    );
  }

  // Default behavior - navigate to property detail page
  return (
    <Link to={`/property/${property.id}`}>
      <Card className="group overflow-hidden border-2 border-border transition-all hover:-translate-y-1 hover:shadow-md">
        <CardHeader className="p-0">
          <div className="relative aspect-[4/3] overflow-hidden">
            {primaryImage ? (
              <img
                src={primaryImage}
                alt={property.title}
                className="h-full w-full object-cover transition-transform group-hover:scale-105"
                onError={(e) => {
                  // Fallback for broken images
                  const target = e.target as HTMLImageElement;
                  target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop';
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-secondary">
                <span className="text-muted-foreground">No image</span>
              </div>
            )}
            {showTier && (
              <div className="absolute left-2 top-2">
                <Badge className={`${tierInfo.color} text-white`}>
                  {tierInfo.name}
                </Badge>
              </div>
            )}
            <div className="absolute right-2 top-2 flex gap-1">
              {property.assignedToTenant && (
                <Badge className="bg-red-500">
                  Occupied
                </Badge>
              )}
              {showStatus && (
                <>
                  {property.verified ? (
                    <Badge className="bg-green-500">
                      <CheckCircle className="mr-1 h-3 w-3" />
                      Verified
                    </Badge>
                  ) : (
                    <Badge variant="destructive">
                      <Clock className="mr-1 h-3 w-3" />
                      Pending
                    </Badge>
                  )}
                </>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="mb-2 flex items-start justify-between">
            <h3 className="font-bold leading-tight">{property.title}</h3>
            <span className="ml-2 whitespace-nowrap text-lg font-bold">
              ${property.price.toLocaleString()}/mo
            </span>
          </div>
          <div className="mb-3 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{property.city}</span>
          </div>
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {property.description}
          </p>
        </CardContent>
        <CardFooter className="border-t-2 border-border p-4">
          <div className="flex w-full items-center justify-between text-sm">
            <div className="flex items-center gap-1">
              <Bed className="h-4 w-4" />
              <span>{property.bedrooms || 'Studio'}</span>
            </div>
            <div className="flex items-center gap-1">
              <Bath className="h-4 w-4" />
              <span>{property.bathrooms}</span>
            </div>
            <div className="flex items-center gap-1">
              <Square className="h-4 w-4" />
              <span>{property.area} sqft</span>
            </div>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}