import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { Zap, Droplet } from "lucide-react";

const chartConfig = {
  electricity: {
    label: "Electricity",
    color: "hsl(var(--chart-1))",
  },
  water: {
    label: "Water",
    color: "hsl(var(--chart-2))",
  },
};

export default function Forecasts() {
  const org = JSON.parse(localStorage.getItem("ecotrack_org") || "{}");

  const { data, isLoading } = useQuery({
    queryKey: [`/api/forecasts/${org.id}`],
    enabled: !!org.id,
  });

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-10 w-32" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const electricityPastWeek = (data as any)?.electricityPastWeek || 0;
  const electricityNextWeek = (data as any)?.electricityNextWeek || 0;
  const waterPastWeek = (data as any)?.waterPastWeek || 0;
  const waterNextWeek = (data as any)?.waterNextWeek || 0;

  const electricityChartData = [
    { period: "Past Week", value: electricityPastWeek },
    { period: "Next Week", value: electricityNextWeek },
  ];

  const waterChartData = [
    { period: "Past Week", value: waterPastWeek },
    { period: "Next Week", value: waterNextWeek },
  ];

  const hasElectricityData = electricityPastWeek > 0;
  const hasWaterData = waterPastWeek > 0;
  const hasAnyData = hasElectricityData || hasWaterData;

  const getPercentageChange = (current: number, previous: number) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous * 100);
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Forecasts</h1>
        <p className="text-muted-foreground mt-2">
          7-day predictions based on your usage patterns
        </p>
      </div>

      {!hasAnyData ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">No forecasts available yet. Data will be generated based on your usage patterns once you've entered some usage records.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {hasElectricityData && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Zap className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg">Electricity Forecast</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={electricityChartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis 
                          dataKey="period" 
                          tick={{ fontSize: 12 }}
                          tickMargin={8}
                        />
                        <YAxis 
                          tick={{ fontSize: 12 }}
                          tickMargin={8}
                          width={50}
                        />
                        <ChartTooltip 
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="rounded-lg border bg-background p-2 shadow-sm">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="flex flex-col">
                                      <span className="text-[0.70rem] uppercase text-muted-foreground">
                                        {payload[0].payload.period}
                                      </span>
                                      <span className="font-bold text-muted-foreground">
                                        {payload[0].value} kWh
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="hsl(var(--chart-1))" 
                          strokeWidth={2}
                          dot={{ r: 4, fill: "hsl(var(--chart-1))" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Past Week</p>
                      <p className="text-2xl font-bold">{electricityPastWeek.toFixed(1)} kWh</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Forecast</p>
                      <p className="text-2xl font-bold text-primary">{electricityNextWeek.toFixed(1)} kWh</p>
                    </div>
                  </div>
                  <div className="pt-2">
                    <p className="text-sm text-muted-foreground">
                      {(() => {
                        const percentChange = getPercentageChange(electricityNextWeek, electricityPastWeek);
                        if (Math.abs(percentChange) < 0.5) return "Usage expected to remain stable";
                        if (percentChange > 0) return `Expected increase of ${percentChange.toFixed(1)}%`;
                        return `Expected decrease of ${Math.abs(percentChange).toFixed(1)}%`;
                      })()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {hasWaterData && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Droplet className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg">Water Forecast</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={waterChartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis 
                          dataKey="period" 
                          tick={{ fontSize: 12 }}
                          tickMargin={8}
                        />
                        <YAxis 
                          tick={{ fontSize: 12 }}
                          tickMargin={8}
                          width={50}
                        />
                        <ChartTooltip 
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="rounded-lg border bg-background p-2 shadow-sm">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="flex flex-col">
                                      <span className="text-[0.70rem] uppercase text-muted-foreground">
                                        {payload[0].payload.period}
                                      </span>
                                      <span className="font-bold text-muted-foreground">
                                        {payload[0].value} L
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="value" 
                          stroke="hsl(var(--chart-2))" 
                          strokeWidth={2}
                          dot={{ r: 4, fill: "hsl(var(--chart-2))" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Past Week</p>
                      <p className="text-2xl font-bold">{waterPastWeek.toFixed(1)} L</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Forecast</p>
                      <p className="text-2xl font-bold text-primary">{waterNextWeek.toFixed(1)} L</p>
                    </div>
                  </div>
                  <div className="pt-2">
                    <p className="text-sm text-muted-foreground">
                      {(() => {
                        const percentChange = getPercentageChange(waterNextWeek, waterPastWeek);
                        if (Math.abs(percentChange) < 0.5) return "Usage expected to remain stable";
                        if (percentChange > 0) return `Expected increase of ${percentChange.toFixed(1)}%`;
                        return `Expected decrease of ${Math.abs(percentChange).toFixed(1)}%`;
                      })()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
