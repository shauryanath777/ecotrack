import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, ChevronRight, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

const pieData = [
  { name: "Item 1", value: 62.5, color: "hsl(var(--chart-1))" },
  { name: "Item 2", value: 25, color: "hsl(var(--chart-2))" },
  { name: "Item 3", value: 12.5, color: "hsl(var(--chart-3))" },
];

const barData = [
  { name: "Item 1", value: 5 },
  { name: "Item 2", value: 10 },
  { name: "Item 3", value: 15 },
  { name: "Item 4", value: 20 },
];

const chartConfig = {
  value: {
    label: "Value",
    color: "hsl(var(--chart-1))",
  },
};

export default function Goals() {
  const { toast } = useToast();
  const [selectedGoal, setSelectedGoal] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({
    description: "",
    targetValue: "",
    metricType: "energy",
  });

  const org = JSON.parse(localStorage.getItem("ecotrack_org") || "{}");

  const { data: goals = [], isLoading } = useQuery({
    queryKey: ["/api/goals", org.id],
    enabled: !!org.id,
  });

  const createGoalMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/goals", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals", org.id] });
      setNewGoal({ description: "", targetValue: "", metricType: "energy" });
      setOpen(false);
      toast({
        title: "Goal Added",
        description: "Your new environmental goal has been created",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create goal",
        variant: "destructive",
      });
    },
  });

  const handleAddGoal = () => {
    if (!newGoal.description || !newGoal.targetValue) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    createGoalMutation.mutate({
      organizationId: org.id,
      description: newGoal.description,
      targetValue: newGoal.targetValue,
      metricType: newGoal.metricType,
    });
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (selectedGoal !== null) {
    const goal = goals.find((g: any) => g.id === selectedGoal);
    const progress = goal ? (parseFloat(goal.currentValue) / parseFloat(goal.targetValue)) * 100 : 0;
    
    return (
      <div className="p-8 space-y-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <button
            onClick={() => setSelectedGoal(null)}
            className="hover:text-foreground transition-colors"
            data-testid="button-back-to-goals"
          >
            Current Goals
          </button>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground">{goal?.description}</span>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{goal?.description}</CardTitle>
            <Progress value={progress} className="mt-4" />
            <p className="text-sm text-muted-foreground mt-2">
              {goal?.currentValue} / {goal?.targetValue} {goal?.metricType === "energy" ? "kWh" : "litres"} ({Math.round(progress)}% complete)
            </p>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Goal Progress Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
              <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
                Your current trajectory suggests goal completion is achievable. 
                Maintaining current conservation rates will ensure success.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>How to achieve goal</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[200px] mb-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" className="text-xs" />
                    <YAxis className="text-xs" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="value" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Focus on peak usage reduction during morning and afternoon hours. 
                Implement automated shutoff systems for non-essential equipment during low-activity periods. 
                Consider upgrading to energy-efficient alternatives where feasible.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Current Goals</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-goal">
              <Plus className="mr-2 h-4 w-4" />
              Add Goal
            </Button>
          </DialogTrigger>
          <DialogContent data-testid="dialog-add-goal">
            <DialogHeader>
              <DialogTitle>Add New Goal</DialogTitle>
              <DialogDescription>
                Create a new environmental goal for your organization
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">Goal Description</Label>
                <Input
                  id="description"
                  placeholder="e.g., Save 1000kW of electricity"
                  value={newGoal.description}
                  onChange={(e) =>
                    setNewGoal({ ...newGoal, description: e.target.value })
                  }
                  data-testid="input-goal-description"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="targetValue">Target Value</Label>
                <Input
                  id="targetValue"
                  type="number"
                  placeholder="1000"
                  value={newGoal.targetValue}
                  onChange={(e) =>
                    setNewGoal({ ...newGoal, targetValue: e.target.value })
                  }
                  data-testid="input-goal-target"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="metricType">Metric Type</Label>
                <Select
                  value={newGoal.metricType}
                  onValueChange={(value) =>
                    setNewGoal({ ...newGoal, metricType: value })
                  }
                >
                  <SelectTrigger data-testid="select-metric-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="energy">Energy (kWh)</SelectItem>
                    <SelectItem value="water">Water (litres)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={handleAddGoal} 
                className="w-full" 
                disabled={createGoalMutation.isPending}
                data-testid="button-save-goal"
              >
                {createGoalMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Goal"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {goals.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">No goals yet. Create your first environmental goal to get started!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {goals.map((goal: any) => {
            const progress = (parseFloat(goal.currentValue) / parseFloat(goal.targetValue)) * 100;
            return (
              <Card
                key={goal.id}
                className="hover-elevate cursor-pointer transition-all"
                onClick={() => setSelectedGoal(goal.id)}
                data-testid={`card-goal-${goal.id}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold">{goal.description}</h3>
                    <span className="text-sm font-medium text-primary">{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
