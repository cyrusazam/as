import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Save } from "lucide-react";

export default function Settings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ["/api/auth/user"],
  });

  const { data: settings } = useQuery({
    queryKey: ["/api/settings"],
  });

  // Form state
  const [formData, setFormData] = useState({
    vocalUsername: "",
    openaiApiKey: "",
    autoPublish: false,
    includeImages: true,
    emailNotifications: false,
    defaultSchedule: "immediate",
    imageProvider: "dalle",
  });

  // Update form data when user and settings are loaded
  useEffect(() => {
    if (user || settings) {
      setFormData({
        vocalUsername: (user as any)?.vocalUsername || "",
        openaiApiKey: (user as any)?.openaiApiKey || "",
        autoPublish: (settings as any)?.autoPublish || false,
        includeImages: (settings as any)?.includeImages || true,
        emailNotifications: (settings as any)?.emailNotifications || false,
        defaultSchedule: (settings as any)?.defaultSchedule || "immediate",
        imageProvider: (settings as any)?.imageProvider || "dalle",
      });
    }
  }, [user, settings]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: { vocalUsername: string; openaiApiKey: string }) => {
      await apiRequest("PUT", "/api/user/profile", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Success",
        description: "Settings saved successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    // Update profile (API keys)
    updateProfileMutation.mutate({
      vocalUsername: formData.vocalUsername,
      openaiApiKey: formData.openaiApiKey,
    });

    // Update settings
    updateSettingsMutation.mutate({
      autoPublish: formData.autoPublish,
      includeImages: formData.includeImages,
      emailNotifications: formData.emailNotifications,
      defaultSchedule: formData.defaultSchedule,
      imageProvider: formData.imageProvider,
    });
  };

  const isLoading = updateProfileMutation.isPending || updateSettingsMutation.isPending;

  return (
    <div>
      <Header title="Settings" />
      
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Settings</h2>
            <p className="text-gray-600">Configure your automation preferences and integrations</p>
          </div>

          <div className="space-y-8">
            {/* Account Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={`${(user as any)?.firstName || ""} ${(user as any)?.lastName || ""}`.trim()}
                      disabled
                      data-testid="input-full-name"
                    />
                    <p className="text-sm text-gray-500 mt-1">Managed by Replit Auth</p>
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      value={(user as any)?.email || ""}
                      disabled
                      data-testid="input-email"
                    />
                    <p className="text-sm text-gray-500 mt-1">Managed by Replit Auth</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Vocal Media Integration */}
            <Card>
              <CardHeader>
                <CardTitle>Vocal Media Integration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="vocalUsername">Vocal Media Username</Label>
                  <Input
                    id="vocalUsername"
                    placeholder="Your Vocal Media username"
                    value={formData.vocalUsername}
                    onChange={(e) => setFormData(prev => ({ ...prev, vocalUsername: e.target.value }))}
                    data-testid="input-vocal-username"
                  />
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">Connection Status</p>
                    <p className="text-sm text-gray-600">
                      {formData.vocalUsername ? "Ready to connect" : "Not configured"}
                    </p>
                  </div>
                  <Badge variant={formData.vocalUsername ? "default" : "secondary"}>
                    {formData.vocalUsername ? "Ready" : "Not Set"}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* AI API Settings */}
            <Card>
              <CardHeader>
                <CardTitle>AI API Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="openaiKey">OpenAI API Key</Label>
                  <div className="flex space-x-3">
                    <Input
                      id="openaiKey"
                      type="password"
                      placeholder="sk-..."
                      value={formData.openaiApiKey}
                      onChange={(e) => setFormData(prev => ({ ...prev, openaiApiKey: e.target.value }))}
                      data-testid="input-openai-key"
                    />
                    <Button variant="outline" disabled>
                      Test
                    </Button>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">Used for article generation</p>
                </div>
                
                <div>
                  <Label htmlFor="imageProvider">Image Generation API</Label>
                  <Select
                    value={formData.imageProvider}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, imageProvider: value }))}
                  >
                    <SelectTrigger data-testid="select-image-provider">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dalle">DALL-E (OpenAI)</SelectItem>
                      <SelectItem value="stability">Stability AI</SelectItem>
                      <SelectItem value="unsplash">Unsplash (Free)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Publishing Preferences */}
            <Card>
              <CardHeader>
                <CardTitle>Publishing Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="autoPublish"
                    checked={formData.autoPublish}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, autoPublish: !!checked }))}
                    data-testid="checkbox-auto-publish"
                  />
                  <Label htmlFor="autoPublish">Auto-publish generated articles</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="includeImages"
                    checked={formData.includeImages}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, includeImages: !!checked }))}
                    data-testid="checkbox-include-images"
                  />
                  <Label htmlFor="includeImages">Include AI-generated images</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="emailNotifications"
                    checked={formData.emailNotifications}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, emailNotifications: !!checked }))}
                    data-testid="checkbox-email-notifications"
                  />
                  <Label htmlFor="emailNotifications">Send email notifications on publish</Label>
                </div>
                
                <div>
                  <Label htmlFor="defaultSchedule">Default Publishing Schedule</Label>
                  <Select
                    value={formData.defaultSchedule}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, defaultSchedule: value }))}
                  >
                    <SelectTrigger data-testid="select-default-schedule">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="immediate">Immediate</SelectItem>
                      <SelectItem value="1hour">1 hour delay</SelectItem>
                      <SelectItem value="morning">Next morning (9 AM)</SelectItem>
                      <SelectItem value="custom">Custom schedule</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Save Button */}
            <div className="flex justify-end">
              <Button 
                onClick={handleSave} 
                disabled={isLoading}
                data-testid="button-save-settings"
              >
                <Save className="mr-2 h-4 w-4" />
                {isLoading ? "Saving..." : "Save Settings"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
