import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Mail } from 'lucide-react';
import { ThreeDotsLoader } from '@/components/ui/three-dots-loader';

export default function VerifyOTP() {
  const navigate = useNavigate();
  const { user, verifyEmailWithOTP, resendOTP } = useAuth();
  const { toast } = useToast();
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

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

    // Automatically resend OTP when page loads
    handleResendOTP(true);
  }, [user, navigate]);

  const handleOtpChange = (index: number, value: string) => {
    // Allow only digits
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Handle backspace
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Join OTP digits
    const otpString = otp.join('');
    
    // Validate OTP
    if (otpString.length !== 6) {
      toast({
        title: 'Invalid OTP',
        description: 'Please enter a 6-digit verification code',
        variant: 'destructive',
      });
      return;
    }

    setVerifying(true);
    try {
      const result = await verifyEmailWithOTP(otpString);
      if (result.success) {
        toast({
          title: 'Email Verified!',
          description: 'Your account is now fully activated.',
        });
        // Refresh user data to reflect verified status
        setTimeout(() => navigate('/dashboard'), 2000);
      } else {
        toast({
          title: 'Verification Failed',
          description: result.message || 'Invalid or expired OTP',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Verification Failed',
        description: 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleResendOTP = async (isAutoSend = false) => {
    setResending(true);
    try {
      const result = await resendOTP();
      if (result.success) {
        if (!isAutoSend) {
          toast({
            title: 'OTP Sent',
            description: 'A new verification code has been sent to your email.',
          });
        }
        // Clear existing OTP
        setOtp(['', '', '', '', '', '']);
        // Focus first input
        const firstInput = document.getElementById('otp-0');
        if (firstInput) firstInput.focus();
      } else {
        toast({
          title: 'Resend Failed',
          description: result.message || 'Failed to resend OTP',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Resend Failed',
        description: 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b-2 border-border p-4">
        <button 
          onClick={() => navigate(-1)} 
          className="inline-flex items-center gap-2 text-sm font-medium hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </header>
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md border-2 border-border bg-card p-8">
          <div className="mb-6 flex justify-center">
            <Mail className="h-16 w-16" />
          </div>

          <h1 className="mb-4 text-center text-2xl font-bold">Verify Your Email</h1>
          
          <p className="mb-6 text-center text-muted-foreground">
            We've sent a 6-digit verification code to{' '}
            <span className="font-medium text-foreground">{user?.email}</span>.
            Please enter the code below to verify your account.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <div className="flex justify-center gap-3">
                {otp.map((digit, index) => (
                  <Input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="h-14 w-12 text-center text-2xl"
                    autoFocus={index === 0}
                  />
                ))}
              </div>
            </div>

            <div className="mb-4">
              <Button 
                type="submit" 
                className="w-full" 
                disabled={verifying || resending}
              >
                {verifying ? <ThreeDotsLoader /> : 'Verify Email'}
              </Button>
            </div>
          </form>

          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Didn't receive the code?
            </p>
            <Button 
              variant="link" 
              className="p-0 text-sm" 
              onClick={() => handleResendOTP()} 
              disabled={resending}
            >
              {resending ? <ThreeDotsLoader /> : 'Resend OTP'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}