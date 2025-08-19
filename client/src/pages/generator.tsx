import Header from "@/components/layout/header";
import ArticleForm from "@/components/generator/article-form";
import ArticlePreview from "@/components/generator/article-preview";

export default function Generator() {
  return (
    <div>
      <Header title="AI Article Generator" />
      
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">AI Article Generator</h2>
            <p className="text-gray-600">Create high-quality, SEO-optimized content with AI assistance</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <ArticleForm />
            <ArticlePreview />
          </div>
        </div>
      </div>
    </div>
  );
}
