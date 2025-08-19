import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Wand2 } from "lucide-react";
import LoadingModal from "@/components/ui/loading-modal";

export default function ArticleForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    topic: "",
    keywords: "",
    length: "medium",
    style: "informative",
    audience: "general",
    includeImages: true,
    seoOptimization: true,
  });

  const generateMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest("POST", "/api/articles/generate", data);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      queryClient.setQueryData(["generated-article"], data);
      toast({
        title: "Success",
        description: "Article generated successfully!",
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
        description: error instanceof Error ? error.message : "Failed to generate article",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.topic.trim()) {
      toast({
        title: "Error",
        description: "Please enter a topic",
        variant: "destructive",
      });
      return;
    }
    generateMutation.mutate(formData);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Article Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="topic">Topic/Title</Label>
              <Input
                id="topic"
                placeholder="Enter your article topic..."
                value={formData.topic}
                onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
                data-testid="input-topic"
              />
            </div>
            
            <div>
              <Label htmlFor="keywords">Target Keywords</Label>
              <Input
                id="keywords"
                placeholder="keyword1, keyword2, keyword3..."
                value={formData.keywords}
                onChange={(e) => setFormData(prev => ({ ...prev, keywords: e.target.value }))}
                data-testid="input-keywords"
              />
            </div>
            
            <div>
              <Label htmlFor="length">Article Length</Label>
              <Select 
                value={formData.length} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, length: value }))}
              >
                <SelectTrigger data-testid="select-length">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">Short (800-1200 words)</SelectItem>
                  <SelectItem value="medium">Medium (1200-2000 words)</SelectItem>
                  <SelectItem value="long">Long (2000-3000 words)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="style">Writing Style</Label>
              <Select 
                value={formData.style} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, style: value }))}
              >
                <SelectTrigger data-testid="select-style">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="informative">Informative</SelectItem>
                  <SelectItem value="conversational">Conversational</SelectItem>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="creative">Creative</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="audience">Target Audience</Label>
              <Select 
                value={formData.audience} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, audience: value }))}
              >
                <SelectTrigger data-testid="select-audience">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General Audience</SelectItem>
                  <SelectItem value="beginners">Beginners</SelectItem>
                  <SelectItem value="professionals">Professionals</SelectItem>
                  <SelectItem value="technical">Technical Experts</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="includeImages"
                  checked={formData.includeImages}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, includeImages: !!checked }))}
                  data-testid="checkbox-include-images"
                />
                <Label htmlFor="includeImages">Include images</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="seoOptimization"
                  checked={formData.seoOptimization}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, seoOptimization: !!checked }))}
                  data-testid="checkbox-seo-optimization"
                />
                <Label htmlFor="seoOptimization">SEO optimization</Label>
              </div>
            </div>
            
            <Button 
              type="submit" 
              className="w-full"
              disabled={generateMutation.isPending}
              data-testid="button-generate-article"
            >
              <Wand2 className="mr-2 h-4 w-4" />
              {generateMutation.isPending ? "Generating..." : "Generate Article"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <LoadingModal 
        isOpen={generateMutation.isPending}
        title="Generating Article"
        description="AI is creating your content..."
      />
    </>
  );
}
