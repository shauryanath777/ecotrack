import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Medal, Award } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

export default function Leaderboard() {
  const { data: leaderboard = [], isLoading } = useQuery({
    queryKey: ["/api/leaderboard"],
  });

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return { Icon: Trophy, color: "text-yellow-500" };
    if (rank === 2) return { Icon: Medal, color: "text-gray-400" };
    if (rank === 3) return { Icon: Award, color: "text-amber-600" };
    return { Icon: null, color: "" };
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Leaderboard</h1>
        <p className="text-muted-foreground mt-2">This month's top 10 energy savers</p>
      </div>

      {leaderboard.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">Leaderboard data will appear here once organizations start tracking their environmental metrics.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4">
            {leaderboard.slice(0, 3).map((org: any, index: number) => {
              const { Icon, color } = getRankIcon(index + 1);
              
              return (
                <Card
                  key={org.id}
                  className="border-2 hover-elevate transition-all"
                  style={{
                    borderColor: index === 0 ? "hsl(var(--chart-3))" : 
                                index === 1 ? "hsl(var(--chart-4))" : 
                                "hsl(var(--chart-5))",
                  }}
                  data-testid={`card-leaderboard-${index + 1}`}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/10">
                          {Icon && <Icon className={`h-8 w-8 ${color}`} />}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-2xl font-bold text-muted-foreground">#{index + 1}</span>
                            <h3 className="text-xl font-bold">{org.name}</h3>
                          </div>
                          <p className="text-sm text-muted-foreground">Environmental Score</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-2xl font-bold px-6 py-3">
                        {org.score.toLocaleString()}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {leaderboard.length > 3 && (
            <Card>
              <CardHeader>
                <CardTitle>Top Performers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leaderboard.slice(3).map((org: any, index: number) => {
                    const rank = index + 4;
                    return (
                      <div
                        key={org.id}
                        className="flex items-center justify-between p-4 rounded-lg hover-elevate transition-all border border-border"
                        data-testid={`row-leaderboard-${rank}`}
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-xl font-bold text-muted-foreground w-8">#{rank}</span>
                          <span className="font-medium">{org.name}</span>
                        </div>
                        <span className="text-lg font-semibold text-primary">
                          {org.score.toLocaleString()}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <Card className="bg-muted/50">
        <CardContent className="p-6">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">How is the score calculated?</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Environmental Score = ((Energy Saved + Water Saved ÷ 1000) ÷ (Total Energy + Total Water ÷ 1000)) × 10,000
            </p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              This formula rewards organizations that achieve higher savings relative to their total consumption, 
              promoting both conservation efforts and overall efficiency. Rankings are updated in real-time based on 
              verified environmental data.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
