import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { PasswordInput } from '@/components/ui/password-input';
import { useToast } from '@/hooks/use-toast';
import { UserRole } from '@/lib/types';
import { Building2, ArrowLeft } from 'lucide-react';
import { ThreeDotsLoader } from '@/components/ui/three-dots-loader';

export default function Auth() {
  const navigate = useNavigate();
  const { user, login, register, forgotPassword } = useAuth();
  const { toast } = useToast();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('tenant');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      if (mode === 'login') {
        const { error } = await login(email, password);
        if (error) {
          // Check if the error is related to email verification
          if (error.includes('verify your email')) {
            toast({
              title: "Email Verification Required",
              description: "Please verify your email before logging in.",
            });
            // Redirect to OTP verification page
            navigate('/verify-otp');
          } else {
            toast({
              title: "Login Failed",
              description: error,
              variant: "destructive",
            });
          }
        } else {
          toast({
            title: "Login Successful",
            description: "Welcome back!",
          });
          navigate('/dashboard');
        }
      } else if (mode === 'register') {
        const { error } = await register(email, password, name, role);
        if (error) {
          toast({
            title: "Registration Failed",
            description: error,
            variant: "destructive",
          });
        } else {
          toast({
            title: "Account Created",
            description: "Please check your email for the verification code.",
          });
          // Redirect to OTP verification page
          navigate('/verify-otp');
        }
      } else if (mode === 'forgot') {
        // Handle forgot password
        const { success, message } = await forgotPassword(email);
        toast({
          title: success ? 'Password Reset Sent' : 'Reset Failed',
          description: message,
          variant: success ? 'default' : 'destructive',
        });
        if (success) {
          setMode('login');
        }
      }
    } catch (error) {
      toast({
        title: mode === 'login' ? "Login Failed" : mode === 'register' ? "Registration Failed" : "Reset Failed",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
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
          <div className="mb-8 text-center">
            <div className="mb-4 flex justify-center">
              <Building2 className="h-12 w-12" />
            </div>
            <h1 className="text-2xl font-bold">
              {mode === 'login' ? 'WELCOME BACK' : 'CREATE ACCOUNT'}
            </h1>
            <p className="mt-2 text-muted-foreground">
              {mode === 'login'
                ? 'Enter your credentials to access your account'
                : 'Register to start using RentConnect'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="mt-1"
                  />
                </div>
                
                <div>
                  <Label>User Type</Label>
                  <RadioGroup
                    value={role}
                    onValueChange={(value) => setRole(value as UserRole)}
                    className="mt-2 grid grid-cols-2 gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="tenant" id="tenant" className="peer" />
                      <Label
                        htmlFor="tenant"
                        className="flex cursor-pointer flex-col items-center justify-center border-2 border-border p-4 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-secondary"
                      >
                        <span className="font-bold">TENANT</span>
                        <span className="text-xs text-muted-foreground">
                          Find properties
                        </span>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="owner" id="owner" className="peer" />
                      <Label
                        htmlFor="owner"
                        className="flex cursor-pointer flex-col items-center justify-center border-2 border-border p-4 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-secondary"
                      >
                        <span className="font-bold">OWNER</span>
                        <span className="text-xs text-muted-foreground">
                          List properties
                        </span>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </>
            )}

            {mode === 'forgot' ? (
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="mt-1"
                />
                <p className="mt-2 text-sm text-muted-foreground">
                  Enter your email address and we'll send you a link to reset your password.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="password">Password</Label>
                  <PasswordInput
                    id="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="mt-1"
                  />
                </div>
              </>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <ThreeDotsLoader />
              ) : mode === 'login' ? (
                'Sign In'
              ) : mode === 'register' ? (
                'Create Account'
              ) : (
                'Send Reset Link'
              )}
            </Button>
          </form>

          {mode === 'login' && (
            <div className="mt-4 text-center">
              <button
                onClick={() => setMode('forgot')}
                className="text-sm font-medium underline"
              >
                Forgot Password?
              </button>
            </div>
          )}

          <div className="mt-6 text-center text-sm">
            {mode === 'login' ? (
              <>
                Don't have an account?{' '}
                <button
                  onClick={() => setMode('register')}
                  className="font-medium underline"
                >
                  Register
                </button>
              </>
            ) : mode === 'forgot' ? (
              <>
                Remember your password?{' '}
                <button
                  onClick={() => setMode('login')}
                  className="font-medium underline"
                >
                  Sign In
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  onClick={() => setMode('login')}
                  className="font-medium underline"
                >
                  Sign In
                </button>
              </>
            )}
          </div>

          {mode === 'login' && (
            <div className="mt-6 border-t-2 border-border pt-6">
              <p className="mb-3 text-center text-sm text-muted-foreground">
                Demo Accounts:
              </p>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between border border-border p-2">
                  <span>Owner:</span>
                  <span className="font-mono">owner@example.com</span>
                </div>
                <div className="flex justify-between border border-border p-2">
                  <span>Tenant:</span>
                  <span className="font-mono">tenant@example.com</span>
                </div>
                <div className="flex justify-between border border-border p-2">
                  <span>Admin:</span>
                  <span className="font-mono">admin@example.com</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}