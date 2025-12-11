import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export default function VerifyEmail() {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    // Redirect if user is not logged in
    if (!user) {
      navigate('/auth');
      return;
    }

    // Redirect if user is already verified
    if (user.verified) {
      navigate('/dashboard');
      return;
    }

    // Redirect to OTP verification page
    navigate('/verify-otp');
  }, [user, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <p>Redirecting to OTP verification...</p>
      </div>
    </div>
  );
}
