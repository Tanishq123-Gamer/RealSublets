import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/Header';
import heroImage from '@/assets/hero-building.jpg';
import { ArrowRight, Building2, Users, Shield, MessageSquare } from 'lucide-react';

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative min-h-[80vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Modern apartment building"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-background/80" />
        </div>
        
        <div className="container relative z-10 mx-auto flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
          <h1 className="mb-6 max-w-4xl text-5xl font-bold leading-tight tracking-tight md:text-7xl">
            FIND YOUR PERFECT
            <span className="block">RENTAL SPACE</span>
          </h1>
          <p className="mb-8 max-w-2xl text-lg text-muted-foreground md:text-xl">
            Connect directly with verified property owners. No middlemen, no hidden fees.
            Just straightforward rentals.
          </p>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Button size="lg" asChild className="text-lg">
              <Link to="/listings">
                Browse Listings
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="text-lg">
              <Link to="/auth?mode=register&role=owner">
                List Your Property
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t-2 border-border py-20">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-bold md:text-4xl">
            HOW IT WORKS
          </h2>
          
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="border-2 border-border p-6 transition-all hover:shadow-md">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center border-2 border-border bg-secondary">
                <Building2 className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-xl font-bold">LIST PROPERTY</h3>
              <p className="text-muted-foreground">
                Property owners can easily list their spaces with photos and details.
              </p>
            </div>
            
            <div className="border-2 border-border p-6 transition-all hover:shadow-md">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center border-2 border-border bg-secondary">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-xl font-bold">GET VERIFIED</h3>
              <p className="text-muted-foreground">
                Our admin team verifies properties for authenticity and safety.
              </p>
            </div>
            
            <div className="border-2 border-border p-6 transition-all hover:shadow-md">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center border-2 border-border bg-secondary">
                <Users className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-xl font-bold">SHOW INTEREST</h3>
              <p className="text-muted-foreground">
                Tenants browse listings and express interest in properties.
              </p>
            </div>
            
            <div className="border-2 border-border p-6 transition-all hover:shadow-md">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center border-2 border-border bg-secondary">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-xl font-bold">CONNECT</h3>
              <p className="text-muted-foreground">
                Chat directly with property owners to finalize your rental.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t-2 border-border bg-secondary py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-6 text-3xl font-bold md:text-4xl">
            READY TO GET STARTED?
          </h2>
          <p className="mb-8 text-lg text-muted-foreground">
            Join thousands of users finding their perfect rental match.
          </p>
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Button size="lg" asChild>
              <Link to="/auth?mode=register&role=tenant">
                Register as Tenant
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/auth?mode=register&role=owner">
                Register as Owner
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-2 border-border py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <Building2 className="h-6 w-6" />
            <span className="font-bold">real-sublets</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            © 2025 real-sublets. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
