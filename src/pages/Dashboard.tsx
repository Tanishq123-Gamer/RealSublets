import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { OwnerDashboard } from '@/components/dashboard/OwnerDashboard';
import { TenantDashboard } from '@/components/dashboard/TenantDashboard';
import { AdminDashboard } from '@/components/dashboard/AdminDashboard';
import { Header } from '@/components/Header';
import { ThreeDotsLoader } from '@/components/ui/three-dots-loader';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <ThreeDotsLoader />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {user.role === 'owner' && <OwnerDashboard />}
        {user.role === 'tenant' && <TenantDashboard />}
        {user.role === 'admin' && <AdminDashboard />}
      </main>
    </div>
  );
}
