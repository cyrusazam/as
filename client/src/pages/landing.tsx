import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Bot, TrendingUp, PenTool, BarChart3 } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center">
      <div className="max-w-md w-full mx-4">
        <Card className="shadow-lg">
          <CardContent className="pt-8 pb-8 px-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4">
                <Bot className="text-white text-2xl" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Vocal AI Publisher</h1>
              <p className="text-gray-600">Automate your content creation and publishing</p>
            </div>
            
            <div className="space-y-4 mb-8">
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <TrendingUp className="w-5 h-5 text-primary" />
                <span>AI-powered topic discovery</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <PenTool className="w-5 h-5 text-primary" />
                <span>Automated article generation</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-gray-600">
                <BarChart3 className="w-5 h-5 text-primary" />
                <span>Performance analytics</span>
              </div>
            </div>
            
            <Button 
              className="w-full"
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-login"
            >
              Sign In with Replit
            </Button>
            
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                Secure authentication powered by Replit
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
