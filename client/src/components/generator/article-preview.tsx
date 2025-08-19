import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Edit, Copy, Image } from "lucide-react";

export default function ArticlePreview() {
  const { data: generatedData } = useQuery({
    queryKey: ["generated-article"],
    enabled: false, // Only fetch when explicitly set
  });

  const article = (generatedData as any)?.article;
  const generated = (generatedData as any)?.generated;

  if (!article || !generated) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Article Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <p className="text-gray-500">Generate an article to see the preview here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Article Preview</CardTitle>
          <div className="flex space-x-2">
            <Button variant="ghost" size="sm" data-testid="button-edit-preview">
              <Edit className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" data-testid="button-copy-preview">
              <Copy className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="prose max-w-none">
          <h1 className="text-xl font-bold text-gray-900 mb-4" data-testid="text-preview-title">
            {article.title}
          </h1>
          
          {/* Image placeholder or actual image */}
          {article.imageUrl ? (
            <img 
              src={article.imageUrl} 
              alt={article.title}
              className="w-full h-48 object-cover rounded-lg mb-6"
            />
          ) : (
            <div className="w-full h-48 bg-gradient-to-r from-blue-100 to-purple-100 rounded-lg flex items-center justify-center mb-6">
              <div className="text-center">
                <Image className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">
                  {generated.imagePrompt ? "AI-generated image will appear here" : "No image generated"}
                </p>
              </div>
            </div>
          )}
          
          <div className="space-y-4 text-sm text-gray-700">
            <p><strong>Excerpt:</strong> {article.excerpt}</p>
            
            <div 
              className="prose prose-sm max-w-none" 
              dangerouslySetInnerHTML={{ __html: article.content.replace(/\n/g, '<br>') }}
              data-testid="text-preview-content"
            />
          </div>
          
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="flex justify-between items-center text-sm text-gray-600">
              <span>Estimated reading time: {Math.ceil((article.wordCount || 0) / 200)} min</span>
              <span>SEO Score: {article.seoScore || 0}/100</span>
            </div>
            
            {article.keywords && article.keywords.length > 0 && (
              <div className="mt-3">
                <p className="text-sm font-medium text-gray-900 mb-2">Keywords:</p>
                <div className="flex flex-wrap gap-2">
                  {article.keywords.map((keyword: string, index: number) => (
                    <span 
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
