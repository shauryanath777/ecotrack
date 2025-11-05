import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart3, TrendingUp, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const org = JSON.parse(localStorage.getItem("ecotrack_org") || "{}");

  const { data: analysisData, isLoading: analysisLoading } = useQuery({
    queryKey: [`/api/analysis/${org.id}`],
    enabled: !!org.id,
  });

  const { data: forecastData, isLoading: forecastLoading } = useQuery({
    queryKey: [`/api/forecasts/${org.id}`],
    enabled: !!org.id,
  });

  const isLoading = analysisLoading || forecastLoading;

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-32 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const avgElectricityPerPerson = (analysisData as any)?.avgElectricityPerPerson || 0;

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-xl">Average Electricity Per Person</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-4">
              <p className="text-5xl font-bold text-primary">{avgElectricityPerPerson.toFixed(2)}</p>
              <p className="text-2xl text-muted-foreground">kWh</p>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10">
                  <BarChart3 className="h-8 w-8 text-blue-500" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">View Analysis</h3>
                  <p className="text-sm text-muted-foreground">
                    Explore detailed consumption patterns and usage metrics
                  </p>
                </div>
              </div>
              <Button 
                onClick={() => setLocation("/analysis")} 
                className="w-full"
                data-testid="button-view-analysis"
              >
                Go to Analysis
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-500/10">
                  <TrendingUp className="h-8 w-8 text-green-500" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">View Forecasts</h3>
                  <p className="text-sm text-muted-foreground">
                    Check predicted usage for the next 7 days
                  </p>
                </div>
              </div>
              <Button 
                onClick={() => setLocation("/forecasts")} 
                className="w-full"
                data-testid="button-view-forecasts"
              >
                Go to Forecasts
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
