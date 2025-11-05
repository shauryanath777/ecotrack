import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function EnterData() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const org = JSON.parse(localStorage.getItem("ecotrack_org") || "{}");

  const [formData, setFormData] = useState({
    studentCount: "",
    staffCount: "",
    classrooms: "",
    electricityPastMonth: "",
    electricityPastWeek: "",
    waterPastMonth: "",
    waterPastWeek: "",
  });

  const { data: orgData } = useQuery({
    queryKey: [`/api/organizations/${org.id}`],
    enabled: !!org.id,
  });

  useEffect(() => {
    if (orgData) {
      setFormData({
        studentCount: (orgData as any).student_count?.toString() || "",
        staffCount: (orgData as any).staff_count?.toString() || "",
        classrooms: (orgData as any).classrooms?.toString() || "",
        electricityPastMonth: "",
        electricityPastWeek: "",
        waterPastMonth: "",
        waterPastWeek: "",
      });
    }
  }, [orgData]);

  /* --------------------------------------------------------------
     UPDATE ORGANIZATION MUTATION
     -------------------------------------------------------------- */
  const updateOrgMutation = useMutation({
    mutationFn: async (data: any) => {
      // apiRequest already parses JSON and throws on error
      return await apiRequest("PATCH", `/api/organizations/${org.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/organizations/${org.id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/analysis/${org.id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/forecasts/${org.id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/dashboard/${org.id}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/leaderboard"] });
      toast({
        title: "Success!",
        description: "Organization details updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  /* --------------------------------------------------------------
     CREATE USAGE RECORD MUTATION
     -------------------------------------------------------------- */
  const createUsageMutation = useMutation({
    mutationFn: async (data: any) => {
      // apiRequest already parses JSON and throws on error
      return await apiRequest("POST", "/api/usage-records", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/analysis/${org.id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/forecasts/${org.id}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/leaderboard"] });
      toast({
        title: "Usage Data Saved!",
        description: "Your usage records have been recorded",
      });
      setFormData((prev) => ({
        ...prev,
        electricityPastMonth: "",
        electricityPastWeek: "",
        waterPastMonth: "",
        waterPastWeek: "",
      }));
    },
    onError: (error: any) => {
      toast({
        title: "Save Failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  /* --------------------------------------------------------------
     FORM SUBMIT HANDLER
     -------------------------------------------------------------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!org.id) {
      toast({
        title: "Error",
        description: "Organization not found. Please log in again.",
        variant: "destructive",
      });
      return;
    }

    // ---- Build organization update payload (only if fields changed) ----
    const orgUpdateData: any = {};

    if (formData.studentCount) {
      const parsed = parseInt(formData.studentCount, 10);
      if (!isNaN(parsed)) orgUpdateData.studentCount = parsed;
    }
    if (formData.staffCount) {
      const parsed = parseInt(formData.staffCount, 10);
      if (!isNaN(parsed)) orgUpdateData.staffCount = parsed;
    }
    if (formData.classrooms) {
      const parsed = parseInt(formData.classrooms, 10);
      if (!isNaN(parsed)) orgUpdateData.classrooms = parsed;
    }

    // ---- Build usage record payload (only if any usage field filled) ----
    const usageData: any = { organizationId: org.id };
    let hasUsageData = false;

    if (formData.electricityPastMonth) {
      const parsed = parseFloat(formData.electricityPastMonth);
      if (!isNaN(parsed)) {
        usageData.electricityPastMonth = parsed;
        hasUsageData = true;
      }
    }
    if (formData.electricityPastWeek) {
      const parsed = parseFloat(formData.electricityPastWeek);
      if (!isNaN(parsed)) {
        usageData.electricityPastWeek = parsed;
        hasUsageData = true;
      }
    }
    if (formData.waterPastMonth) {
      const parsed = parseFloat(formData.waterPastMonth);
      if (!isNaN(parsed)) {
        usageData.waterPastMonth = parsed;
        hasUsageData = true;
      }
    }
    if (formData.waterPastWeek) {
      const parsed = parseFloat(formData.waterPastWeek);
      if (!isNaN(parsed)) {
        usageData.waterPastWeek = parsed;
        hasUsageData = true;
      }
    }

    // ---- Execute mutations (in parallel is fine) ----
    if (Object.keys(orgUpdateData).length > 0) {
      await updateOrgMutation.mutateAsync(orgUpdateData);
    }
    if (hasUsageData) {
      await createUsageMutation.mutateAsync(usageData);
    }
  };

  const isPending = updateOrgMutation.isPending || createUsageMutation.isPending;

  return (
    <div className="p-8 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Enter Data</h1>
        <p className="text-muted-foreground mt-2">
          Update your organization details and record usage data
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ---------- ORGANIZATION DETAILS ---------- */}
        <Card>
          <CardHeader>
            <CardTitle>Organization Details</CardTitle>
            <CardDescription>
              Basic information about your organization (optional)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="studentCount">Number of Students</Label>
                <Input
                  id="studentCount"
                  type="number"
                  placeholder="Enter student count"
                  value={formData.studentCount}
                  onChange={(e) =>
                    setFormData({ ...formData, studentCount: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="staffCount">Number of Staff</Label>
                <Input
                  id="staffCount"
                  type="number"
                  placeholder="Enter staff count"
                  value={formData.staffCount}
                  onChange={(e) =>
                    setFormData({ ...formData, staffCount: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="classrooms">Number of Classrooms</Label>
                <Input
                  id="classrooms"
                  type="number"
                  placeholder="Enter classroom count"
                  value={formData.classrooms}
                  onChange={(e) =>
                    setFormData({ ...formData, classrooms: e.target.value })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ---------- ELECTRICITY USAGE ---------- */}
        <Card>
          <CardHeader>
            <CardTitle>Electricity Usage</CardTitle>
            <CardDescription>
              Record your electricity consumption in kWh
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="electricityPastMonth">
                  Past Month Usage (kWh)
                </Label>
                <Input
                  id="electricityPastMonth"
                  type="number"
                  step="0.01"
                  placeholder="e.g., 1500.50"
                  value={formData.electricityPastMonth}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      electricityPastMonth: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="electricityPastWeek">
                  Past Week Usage (kWh)
                </Label>
                <Input
                  id="electricityPastWeek"
                  type="number"
                  step="0.01"
                  placeholder="e.g., 350.25"
                  value={formData.electricityPastWeek}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      electricityPastWeek: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ---------- WATER USAGE ---------- */}
        <Card>
          <CardHeader>
            <CardTitle>Water Usage</CardTitle>
            <CardDescription>
              Record your water consumption in liters
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="waterPastMonth">Past Month Usage (liters)</Label>
                <Input
                  id="waterPastMonth"
                  type="number"
                  step="0.01"
                  placeholder="e.g., 25000.00"
                  value={formData.waterPastMonth}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      waterPastMonth: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="waterPastWeek">Past Week Usage (liters)</Label>
                <Input
                  id="waterPastWeek"
                  type="number"
                  step="0.01"
                  placeholder="e.g., 6000.00"
                  value={formData.waterPastWeek}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      waterPastWeek: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ---------- SUBMIT BUTTON ---------- */}
        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Update Details
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}