import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, Camera, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertIssueSchema } from "@shared/schema";
import { z } from "zod";

const formSchema = insertIssueSchema.extend({
  image: z.instanceof(File).optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function IssueForm() {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      reporterId: "temp-user", // In a real app, this would come from auth
      category: "",
      priority: "medium",
      isPublic: true,
    },
  });

  const createIssueMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const data = new FormData();
      
      // Append all form fields
      Object.entries(formData).forEach(([key, value]) => {
        if (key !== 'image' && value !== undefined && value !== null) {
          data.append(key, value.toString());
        }
      });
      
      // Append image if exists
      if (selectedFile) {
        data.append('image', selectedFile);
      }

      const response = await fetch('/api/issues', {
        method: 'POST',
        body: data,
      });

      if (!response.ok) {
        throw new Error('Failed to create issue');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Issue reported successfully!",
        description: "Your report has been submitted and will be reviewed by authorities.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/issues"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setLocation({ lat, lng });
          setValue("latitude", lat);
          setValue("longitude", lng);
          
          // Reverse geocoding to get address
          fetch(`https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&key=${import.meta.env.VITE_OPENCAGE_API_KEY || 'demo'}`)
            .then(res => res.json())
            .then(data => {
              if (data.results && data.results[0]) {
                setValue("address", data.results[0].formatted);
              }
            })
            .catch(() => {
              setValue("address", `${lat.toFixed(6)}, ${lng.toFixed(6)}`);
            });
        },
        (error) => {
          toast({
            title: "Location Error",
            description: "Unable to get your location. Please enter manually.",
            variant: "destructive",
          });
        }
      );
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        setSelectedFile(file);
      } else {
        toast({
          title: "Invalid file",
          description: "Please select an image file.",
          variant: "destructive",
        });
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const onSubmit = (data: FormData) => {
    if (!location) {
      toast({
        title: "Location Required",
        description: "Please set the location for your report.",
        variant: "destructive",
      });
      return;
    }
    
    createIssueMutation.mutate(data);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto" data-testid="issue-form">
      <CardHeader>
        <CardTitle className="flex items-center gap-2" data-testid="form-title">
          <Camera className="h-5 w-5" />
          Report a Civic Issue
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Image Upload */}
          <div className="space-y-2">
            <Label htmlFor="image">Photo Evidence</Label>
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                dragActive
                  ? "border-primary bg-primary/5"
                  : "border-gray-300 hover:border-primary"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              data-testid="image-upload-area"
            >
              {selectedFile ? (
                <div className="space-y-2">
                  <img
                    src={URL.createObjectURL(selectedFile)}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded"
                    data-testid="image-preview"
                  />
                  <p className="text-sm text-muted-foreground">{selectedFile.name}</p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedFile(null)}
                    data-testid="button-remove-image"
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                  <p className="text-muted-foreground">
                    Drag and drop an image here, or{" "}
                    <label htmlFor="file-input" className="text-primary cursor-pointer">
                      browse
                    </label>
                  </p>
                  <input
                    id="file-input"
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    data-testid="input-file"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Issue Title *</Label>
            <Input
              id="title"
              placeholder="Brief description of the issue"
              {...register("title")}
              data-testid="input-title"
            />
            {errors.title && (
              <p className="text-sm text-destructive" data-testid="error-title">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Detailed description of the issue"
              {...register("description")}
              data-testid="input-description"
            />
            {errors.description && (
              <p className="text-sm text-destructive" data-testid="error-description">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category">Category *</Label>
            <Select onValueChange={(value) => setValue("category", value)}>
              <SelectTrigger data-testid="select-category">
                <SelectValue placeholder="Select issue category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pothole">Pothole</SelectItem>
                <SelectItem value="streetlight">Streetlight</SelectItem>
                <SelectItem value="waste">Waste Management</SelectItem>
                <SelectItem value="drainage">Drainage</SelectItem>
                <SelectItem value="road">Road Damage</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            {errors.category && (
              <p className="text-sm text-destructive" data-testid="error-category">
                {errors.category.message}
              </p>
            )}
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Select defaultValue="medium" onValueChange={(value) => setValue("priority", value)}>
              <SelectTrigger data-testid="select-priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <Label>Location *</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={getCurrentLocation}
                className="flex-shrink-0"
                data-testid="button-get-location"
              >
                <MapPin className="h-4 w-4 mr-2" />
                Get Current Location
              </Button>
              {location && (
                <div className="flex-1 px-3 py-2 border rounded-md bg-muted text-sm" data-testid="location-display">
                  {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                </div>
              )}
            </div>
            <Input
              placeholder="Street address"
              {...register("address")}
              data-testid="input-address"
            />
            {errors.address && (
              <p className="text-sm text-destructive" data-testid="error-address">
                {errors.address.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={createIssueMutation.isPending}
            data-testid="button-submit-issue"
          >
            {createIssueMutation.isPending ? "Submitting..." : "Submit Report"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
