import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Users, GraduationCap, Building2, Zap, Droplet, TrendingUp } from "lucide-react";

export default function Analysis() {
  const org = JSON.parse(localStorage.getItem("ecotrack_org") || "{}");

  const { data, isLoading } = useQuery({
    queryKey: [`/api/analysis/${org.id}`],
    enabled: !!org.id,
  });

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-10 w-32" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-6 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const studentCount = (data as any)?.studentCount || 0;
  const staffCount = (data as any)?.staffCount || 0;
  const classrooms = (data as any)?.classrooms || 0;
  const peopleCount = (data as any)?.peopleCount || 0;
  const totalElectricity = (data as any)?.totalElectricity || 0;
  const totalWater = (data as any)?.totalWater || 0;
  const avgElectricityPerPerson = (data as any)?.avgElectricityPerPerson || 0;
  const avgWaterPerPerson = (data as any)?.avgWaterPerPerson || 0;
  const avgElectricityPerStudent = (data as any)?.avgElectricityPerStudent || 0;
  const avgWaterPerStudent = (data as any)?.avgWaterPerStudent || 0;
  const avgElectricityPerClassroom = (data as any)?.avgElectricityPerClassroom || 0;
  const avgWaterPerClassroom = (data as any)?.avgWaterPerClassroom || 0;

  const hasData = totalElectricity > 0 || totalWater > 0;

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Analysis</h1>
        <p className="text-muted-foreground mt-2">
          Detailed breakdown of your environmental metrics
        </p>
      </div>

      {!hasData ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">
              No usage data available yet. Start by entering your electricity and water consumption in the Enter Data tab.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div>
            <h2 className="text-xl font-semibold mb-4">Organization Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-primary" />
                    <CardTitle className="text-sm font-medium text-muted-foreground">Students</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{studentCount}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    <CardTitle className="text-sm font-medium text-muted-foreground">Staff</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{staffCount}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-5 w-5 text-primary" />
                    <CardTitle className="text-sm font-medium text-muted-foreground">Classrooms</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{classrooms}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    <CardTitle className="text-sm font-medium text-muted-foreground">Total People</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{peopleCount}</div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Usage in Past Month</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-primary" />
                    <CardTitle className="text-sm font-medium text-muted-foreground">Electricity (Past Month)</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{totalElectricity.toFixed(2)} kWh</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Droplet className="h-5 w-5 text-primary" />
                    <CardTitle className="text-sm font-medium text-muted-foreground">Water (Past Month)</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{totalWater.toFixed(2)} L</div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Per Person Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Number of People vs Electricity Usage
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">People Count:</span>
                    <span className="text-2xl font-bold">{peopleCount}</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">Avg Electricity/Person:</span>
                    <span className="text-2xl font-bold text-primary">{avgElectricityPerPerson.toFixed(2)} kWh</span>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Number of People vs Water Usage
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">People Count:</span>
                    <span className="text-2xl font-bold">{peopleCount}</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">Avg Water/Person:</span>
                    <span className="text-2xl font-bold text-primary">{avgWaterPerPerson.toFixed(2)} L</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Per Student Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Number of Students vs Electricity Usage
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">Student Count:</span>
                    <span className="text-2xl font-bold">{studentCount}</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">Avg Electricity/Student:</span>
                    <span className="text-2xl font-bold text-primary">{avgElectricityPerStudent.toFixed(2)} kWh</span>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Number of Students vs Water Usage
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">Student Count:</span>
                    <span className="text-2xl font-bold">{studentCount}</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">Avg Water/Student:</span>
                    <span className="text-2xl font-bold text-primary">{avgWaterPerStudent.toFixed(2)} L</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Per Classroom Metrics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Number of Classrooms vs Electricity Usage
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">Classroom Count:</span>
                    <span className="text-2xl font-bold">{classrooms}</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">Avg Electricity/Classroom:</span>
                    <span className="text-2xl font-bold text-primary">{avgElectricityPerClassroom.toFixed(2)} kWh</span>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Number of Classrooms vs Water Usage
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">Classroom Count:</span>
                    <span className="text-2xl font-bold">{classrooms}</span>
                  </div>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm text-muted-foreground">Avg Water/Classroom:</span>
                    <span className="text-2xl font-bold text-primary">{avgWaterPerClassroom.toFixed(2)} L</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
