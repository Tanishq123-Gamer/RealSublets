import { useState, useEffect } from 'react';
import { User } from '@/lib/types';
import { reports, properties } from '@/lib/backend';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { User as UserIcon, Calendar, Mail, CheckCircle, XCircle, Trash2, Home } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ThreeDotsLoader } from '@/components/ui/three-dots-loader';
import { useNavigate } from 'react-router-dom';

interface UserDetailsDialogProps {
  userId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUserUpdate?: (user: User) => void; // Callback for when user is updated
  onDeleteUser?: (userId: string) => void; // Callback for when user is deleted
}

export function UserDetailsDialog({ userId, open, onOpenChange, onUserUpdate, onDeleteUser }: UserDetailsDialogProps) {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [updatingVerification, setUpdatingVerification] = useState(false);
  const [deletingUser, setDeletingUser] = useState(false);
  const [assignedProperties, setAssignedProperties] = useState<any[]>([]);

  useEffect(() => {
    const loadUser = async () => {
      if (!userId || !open) return;
      
      setLoading(true);
      try {
        const userData = await reports.getUserById(userId);
        setUser(userData);
        
        // If user is a tenant, fetch assigned properties
        if (userData && userData.role === 'tenant') {
          try {
            const assignedProps = await properties.getByTenant(userId);
            setAssignedProperties(assignedProps);
          } catch (error) {
            console.error('Error loading assigned properties:', error);
          }
        }
      } catch (error) {
        console.error('Error loading user:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [userId, open]);

  const handleVerifyUser = async () => {
    if (!user) return;
    
    setUpdatingVerification(true);
    try {
      const result = await reports.updateUserVerification(user.id, true);
      if (result.success && result.user) {
        setUser(result.user);
        if (onUserUpdate) {
          onUserUpdate(result.user);
        }
        toast({
          title: "User Verified",
          description: `${result.user.name} has been successfully verified.`,
        });
      } else {
        toast({
          title: "Verification Failed",
          description: result.error || "Failed to verify user",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Verification Failed",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setUpdatingVerification(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!user) return;
    
    // Confirm deletion
    if (!window.confirm(`Are you sure you want to delete ${user.name}? This action cannot be undone.`)) {
      return;
    }
    
    setDeletingUser(true);
    try {
      const result = await reports.deleteUser(user.id);
      if (result.success) {
        toast({
          title: "User Deleted",
          description: `${user.name} has been successfully deleted.`,
        });
        // Close the dialog
        onOpenChange(false);
        // Notify parent component
        if (onDeleteUser) {
          onDeleteUser(user.id);
        }
      } else {
        toast({
          title: "Deletion Failed",
          description: result.error || "Failed to delete user",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Deletion Failed",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setDeletingUser(false);
    }
  };

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">USER DETAILS</DialogTitle>
        </DialogHeader>
        
        {loading ? (
          <div className="py-10 text-center">
            <ThreeDotsLoader />
          </div>
        ) : user ? (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
                <UserIcon className="h-8 w-8" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{user.name}</h2>
                <p className="text-muted-foreground">{user.email}</p>
              </div>
            </div>
            
            <div className="grid gap-4">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="font-medium">User ID</span>
                <span className="font-mono text-sm">{user.id}</span>
              </div>
              
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="font-medium">Role</span>
                <Badge className="capitalize">{user.role}</Badge>
              </div>
              
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="font-medium">Email</span>
                <span>{user.email}</span>
              </div>
              
              <div className="flex items-center justify-between border-b border-border pb-2">
                <span className="font-medium">Verification Status</span>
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
              </div>
              
              <div className="flex items-center justify-between">
                <span className="font-medium">Member Since</span>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              
              {/* Assigned Properties Section for Tenants */}
              {user.role === 'tenant' && assignedProperties.length > 0 && (
                <div className="border-t border-border pt-4">
                  <h3 className="font-medium mb-2">Assigned Properties</h3>
                  <div className="space-y-2">
                    {assignedProperties.map((property) => (
                      <div 
                        key={property.id} 
                        className="flex items-center justify-between p-2 rounded border border-border hover:bg-secondary cursor-pointer"
                        onClick={() => navigate(`/property/${property.id}`)}
                      >
                        <div className="flex items-center gap-2">
                          <Home className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{property.title}</span>
                        </div>
                        <Badge className="text-xs" variant="secondary">
                          View Details
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {!user.verified && (
              <div className="rounded-lg bg-yellow-50 p-4">
                <h3 className="mb-2 font-medium text-yellow-800">User Not Verified</h3>
                <p className="mb-3 text-sm text-yellow-700">
                  This user's account has not been verified. You can manually verify this user if they meet the requirements.
                </p>
                <Button 
                  onClick={handleVerifyUser} 
                  disabled={updatingVerification}
                  className="w-full"
                >
                  {updatingVerification ? 'Verifying...' : 'Mark as Verified'}
                </Button>
              </div>
            )}
            
            <div className="flex justify-end gap-2">
              {user?.role !== 'admin' && (
                <Button 
                  variant="destructive" 
                  onClick={handleDeleteUser}
                  disabled={deletingUser}
                >
                  {deletingUser ? (
                    <>
                      <ThreeDotsLoader />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete User
                    </>
                  )}
                </Button>
              )}
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <div className="py-10 text-center">
            <p>User not found</p>
            <div className="mt-4">
              <Button onClick={() => onOpenChange(false)}>Close</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}