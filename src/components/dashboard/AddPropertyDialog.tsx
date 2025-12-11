import { useState, ChangeEvent } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { properties } from '@/lib/backend';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, X, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ThreeDotsLoader } from '@/components/ui/three-dots-loader';

interface AddPropertyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPropertyAdded: () => void;
}

export function AddPropertyDialog({ open, onOpenChange, onPropertyAdded }: AddPropertyDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    address: '',
    city: '',
    price: '',
    bedrooms: '',
    bathrooms: '',
    area: '',
  });

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    // Convert FileList to Array
    const fileList = Array.from(files);
    
    // Check if adding these files would exceed the limit
    if (imageFiles.length + fileList.length > 5) {
      toast({
        title: 'Too many images',
        description: 'You can only upload a maximum of 5 images.',
        variant: 'destructive',
      });
      return;
    }
    
    // Validate file sizes (max 5MB each)
    const oversizedFiles = fileList.filter(file => file.size > 5 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      toast({
        title: 'File too large',
        description: `Each image must be smaller than 5MB. ${oversizedFiles.length} file(s) exceeded this limit.`,
        variant: 'destructive',
      });
      return;
    }
    
    // Validate file types
    const invalidFiles = fileList.filter(file => !file.type.match('image.*'));
    if (invalidFiles.length > 0) {
      toast({
        title: 'Invalid file type',
        description: 'Only image files are allowed.',
        variant: 'destructive',
      });
      return;
    }
    
    // Add valid files
    setImageFiles(prev => [...prev, ...fileList]);
    
    // Create previews
    fileList.forEach(file => {
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreviews(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    // Revoke the preview URL to free memory
    URL.revokeObjectURL(imagePreviews[index]);
    
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // Check if user is verified (except for admin accounts)
    if (!user.verified && user.role !== 'admin') {
      toast({
        title: 'Email Verification Required',
        description: 'Please verify your email before adding properties.',
        variant: 'destructive',
      });
      navigate('/verify-otp');
      return;
    }
    
    setLoading(true);
    try {
      // Prepare form data
      const propertyData = {
        ...formData,
        price: parseInt(formData.price),
        bedrooms: parseInt(formData.bedrooms),
        bathrooms: parseInt(formData.bathrooms),
        area: parseInt(formData.area),
      };

      // Upload images first
      let imageUrls: string[] = [];
      if (imageFiles.length > 0) {
        // In a real app, you would upload to a cloud service like AWS S3
        // For now, we'll just simulate with base64 encoding
        imageUrls = await Promise.all(
          imageFiles.map(file => {
            return new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });
          })
        );
      }

      // Create property
      await properties.create({
        ...propertyData,
        images: imageUrls,
        ownerId: user.id,
        ownerName: user.name,
        ownerVerified: false
      });
      
      toast({
        title: 'Success',
        description: 'Property listing created successfully!',
      });
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        address: '',
        city: '',
        price: '',
        bedrooms: '',
        bathrooms: '',
        area: '',
      });
      setImageFiles([]);
      setImagePreviews([]);
      
      onOpenChange(false);
      onPropertyAdded();
    } catch (error) {
      console.error('Error creating property:', error);
      toast({
        title: 'Error',
        description: 'Failed to create property listing. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Reset form
    setFormData({
      title: '',
      description: '',
      address: '',
      city: '',
      price: '',
      bedrooms: '',
      bathrooms: '',
      area: '',
    });
    
    // Revoke all preview URLs
    imagePreviews.forEach(url => URL.revokeObjectURL(url));
    setImageFiles([]);
    setImagePreviews([]);
    
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-2 sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            LIST NEW PROPERTY
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Property Title</Label>
            <Input
              id="title"
              name="title"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="e.g., Modern Downtown Apartment"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Describe your property..."
              rows={4}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="Street address"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                placeholder="City name"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="price">Monthly Rent ($)</Label>
              <Input
                id="price"
                name="price"
                type="number"
                min="0"
                value={formData.price}
                onChange={handleInputChange}
                placeholder="2500"
                required
              />
            </div>
            <div>
              <Label htmlFor="area">Area (sqft)</Label>
              <Input
                id="area"
                name="area"
                type="number"
                min="0"
                value={formData.area}
                onChange={handleInputChange}
                placeholder="1200"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="bedrooms">Bedrooms</Label>
              <Input
                id="bedrooms"
                name="bedrooms"
                type="number"
                min="0"
                value={formData.bedrooms}
                onChange={handleInputChange}
                placeholder="0 for studio"
                required
              />
            </div>
            <div>
              <Label htmlFor="bathrooms">Bathrooms</Label>
              <Input
                id="bathrooms"
                name="bathrooms"
                type="number"
                min="0"
                step="0.5"
                value={formData.bathrooms}
                onChange={handleInputChange}
                placeholder="1"
                required
              />
            </div>
          </div>

          {/* Image Upload Section */}
          <div>
            <Label>Property Images</Label>
            <div className="mt-2 space-y-4">
              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`Preview ${index + 1}`}
                        className="aspect-square w-full rounded-lg border-2 border-border object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute -right-2 -top-2 h-6 w-6 rounded-full"
                        onClick={() => removeImage(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              
              {/* File Upload */}
              <div>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border p-6 transition-colors hover:border-primary">
                  <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
                  <p className="text-sm font-medium text-muted-foreground">
                    Click to upload images
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PNG, JPG up to 1MB (Max 5 images)
                  </p>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    disabled={imageFiles.length >= 5}
                  />
                </label>
                
                {imageFiles.length >= 5 && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Maximum of 5 images reached
                  </p>
                )}
              </div>
              
              {imageFiles.length === 0 && (
                <div className="text-sm text-muted-foreground">
                  <p>No images uploaded. Sample images will be used.</p>
                  <p className="mt-1">Upload images for your property (Max 5 images, 1MB each).</p>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
            >
              Cancel
            </Button>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <ThreeDotsLoader size="sm" className="mr-2" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Property
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}