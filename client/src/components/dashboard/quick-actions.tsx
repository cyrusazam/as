import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lightbulb, Wand2, Calendar, ArrowRight } from "lucide-react";

export default function QuickActions() {
  const [, setLocation] = useLocation();

  const actions = [
    {
      title: "Discover Topics",
      description: "Find trending topics with SEO potential",
      icon: Lightbulb,
      color: "bg-blue-100 text-blue-600",
      href: "/topics",
      testId: "button-discover-topics",
    },
    {
      title: "Generate Article", 
      description: "Create AI-powered content instantly",
      icon: Wand2,
      color: "bg-green-100 text-green-600",
      href: "/generator",
      testId: "button-generate-article",
    },
    {
      title: "Schedule Publishing",
      description: "Plan your content calendar",
      icon: Calendar,
      color: "bg-purple-100 text-purple-600",
      href: "/articles",
      testId: "button-schedule-publishing",
    },
  ];

  return (
    <Card data-testid="component-quick-actions">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {actions.map((action) => (
          <Button
            key={action.title}
            variant="outline"
            className="w-full flex items-center space-x-4 p-4 h-auto justify-start"
            onClick={() => setLocation(action.href)}
            data-testid={action.testId}
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${action.color}`}>
              <action.icon className="h-5 w-5" />
            </div>
            <div className="text-left flex-1">
              <h4 className="font-medium text-gray-900">{action.title}</h4>
              <p className="text-sm text-gray-600">{action.description}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-gray-400" />
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
