import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { PropertyCard } from '@/components/PropertyCard';
import { properties } from '@/lib/backend';
import { Property } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ThreeDotsLoader } from '@/components/ui/three-dots-loader';
import { Search, SlidersHorizontal } from 'lucide-react';

export default function Listings() {
  const [allProperties, setAllProperties] = useState<Property[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [priceSort, setPriceSort] = useState('none');

  useEffect(() => {
    const loadProperties = async () => {
      const data = await properties.getVerified();
      setAllProperties(data);
      setFilteredProperties(data);
      setLoading(false);
    };
    loadProperties();
  }, []);

  useEffect(() => {
    let result = [...allProperties];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.city.toLowerCase().includes(query)
      );
    }

    // City filter
    if (cityFilter !== 'all') {
      result = result.filter((p) => p.city === cityFilter);
    }

    // Price sort
    if (priceSort === 'low') {
      result.sort((a, b) => a.price - b.price);
    } else if (priceSort === 'high') {
      result.sort((a, b) => b.price - a.price);
    }

    setFilteredProperties(result);
  }, [searchQuery, cityFilter, priceSort, allProperties]);

  const cities = [...new Set(allProperties.map((p) => p.city))];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">AVAILABLE PROPERTIES</h1>
          <p className="text-muted-foreground">
            Browse verified rental properties in your area
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-col gap-4 border-2 border-border bg-card p-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search properties..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-4">
            <Select value={cityFilter} onValueChange={setCityFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="All Cities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                {cities.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={priceSort} onValueChange={setPriceSort}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="Sort by Price" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Default</SelectItem>
                <SelectItem value="low">Price: Low to High</SelectItem>
                <SelectItem value="high">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="py-20 text-center">
            <ThreeDotsLoader />
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-lg font-medium">No properties found</p>
            <p className="text-muted-foreground">
              Try adjusting your search or filters
            </p>
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground">
              Showing {filteredProperties.length} properties
            </p>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} showStatus={true} showTier={true} />
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
