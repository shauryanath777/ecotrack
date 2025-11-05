import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { Leaf, Loader2, Building2, UserPlus, TreePine, Droplets, Zap } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

type SignupMode = "create" | "join" | null;

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLogin, setIsLogin] = useState(true);
  const [signupMode, setSignupMode] = useState<SignupMode>(null);
  const [formData, setFormData] = useState({
    organizationName: "",
    organizationEmail: "",
    username: "",
    organizationPassword: "",
    userPassword: "",
  });

  const { data: organizations = [] } = useQuery({
    queryKey: ["organizations"],
    queryFn: async () => apiRequest("GET", "/api/organizations"),
    enabled: !isLogin && signupMode === "join",
  });

  const loginMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/auth/login", data),
    onSuccess: (data) => {
      localStorage.setItem("ecotrack_user", JSON.stringify(data.user));
      localStorage.setItem("ecotrack_org", JSON.stringify(data.organization));
      toast({
        title: "Welcome to EcoTrack!",
        description: `Logged in as ${data.user.username}`,
      });
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      toast({
        title: "Login Failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const createOrgMutation = useMutation({
    mutationFn: (data: any) =>
      apiRequest("POST", "/api/auth/create-organization", data),
    onSuccess: (data) => {
      localStorage.setItem("ecotrack_user", JSON.stringify(data.user));
      localStorage.setItem("ecotrack_org", JSON.stringify(data.organization));
      toast({
        title: "Organization Created!",
        description: `Welcome ${data.user.username} from ${data.organization.name}`,
      });
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      toast({
        title: "Creation Failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const joinOrgMutation = useMutation({
    mutationFn: (data: any) =>
      apiRequest("POST", "/api/auth/join-organization", data),
    onSuccess: (data) => {
      localStorage.setItem("ecotrack_user", JSON.stringify(data.user));
      localStorage.setItem("ecotrack_org", JSON.stringify(data.organization));
      toast({
        title: "Welcome to EcoTrack!",
        description: `Joined ${data.organization.name} as ${data.user.username}`,
      });
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      toast({
        title: "Join Failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      loginMutation.mutate({
        organizationName: formData.organizationName,
        username: formData.username,
        organizationPassword: formData.organizationPassword,
        userPassword: formData.userPassword,
      });
    } else if (signupMode === "create") {
      createOrgMutation.mutate({
        organizationName: formData.organizationName,
        organizationEmail: formData.organizationEmail,
        organizationPassword: formData.organizationPassword,
        username: formData.username,
        userPassword: formData.userPassword,
      });
    } else if (signupMode === "join") {
      joinOrgMutation.mutate({
        organizationName: formData.organizationName,
        organizationPassword: formData.organizationPassword,
        username: formData.username,
        userPassword: formData.userPassword,
      });
    }
  };

  const resetSignupMode = () => {
    setSignupMode(null);
    setFormData({
      organizationName: "",
      organizationEmail: "",
      username: "",
      organizationPassword: "",
      userPassword: "",
    });
  };

  useEffect(() => {
    if (isLogin) resetSignupMode();
  }, [isLogin]);

  const isPending =
    loginMutation.isPending ||
    createOrgMutation.isPending ||
    joinOrgMutation.isPending;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-950/20 dark:via-emerald-950/20 dark:to-teal-950/20 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      
      <div className="absolute top-20 left-10 opacity-10">
        <TreePine className="h-32 w-32 text-green-600" />
      </div>
      <div className="absolute bottom-20 right-10 opacity-10">
        <Droplets className="h-28 w-28 text-blue-600" />
      </div>
      <div className="absolute top-1/2 right-1/4 opacity-5">
        <Zap className="h-40 w-40 text-yellow-600" />
      </div>

      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8 space-y-4">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg">
                <Leaf className="h-10 w-10 text-white" />
              </div>
              <h1 className="text-5xl font-bold bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent">
                EcoTrack
              </h1>
            </div>
            <p className="text-lg text-muted-foreground max-w-sm mx-auto">
              Track, analyze, and reduce your environmental footprint
            </p>
            <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground pt-2">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-yellow-600" />
                <span>Energy</span>
              </div>
              <div className="flex items-center gap-2">
                <Droplets className="h-4 w-4 text-blue-600" />
                <span>Water</span>
              </div>
              <div className="flex items-center gap-2">
                <TreePine className="h-4 w-4 text-green-600" />
                <span>Impact</span>
              </div>
            </div>
          </div>

          <Card className="border-2 shadow-2xl backdrop-blur-sm bg-background/95">
            <CardHeader className="space-y-4 pb-4">
              <div className="flex justify-center gap-2">
                <Button
                  variant={isLogin ? "default" : "ghost"}
                  onClick={() => setIsLogin(true)}
                  className="flex-1 transition-all"
                  size="lg"
                >
                  Log in
                </Button>
                <Button
                  variant={!isLogin ? "default" : "ghost"}
                  onClick={() => setIsLogin(false)}
                  className="flex-1 transition-all"
                  size="lg"
                >
                  Sign up
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pb-8">
              {!isLogin && signupMode === null ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground text-center mb-6">
                    Choose how you'd like to get started with EcoTrack
                  </p>
                  <Button
                    onClick={() => setSignupMode("create")}
                    className="w-full h-auto py-6 flex flex-col items-center gap-3 transition-all hover:scale-105"
                    variant="outline"
                  >
                    <div className="p-3 rounded-full bg-primary/10">
                      <Building2 className="h-7 w-7 text-primary" />
                    </div>
                    <div>
                      <div className="font-semibold text-lg">Create Organization</div>
                      <div className="text-xs text-muted-foreground">
                        Start tracking for your organization
                      </div>
                    </div>
                  </Button>
                  <Button
                    onClick={() => setSignupMode("join")}
                    className="w-full h-auto py-6 flex flex-col items-center gap-3 transition-all hover:scale-105"
                    variant="outline"
                  >
                    <div className="p-3 rounded-full bg-primary/10">
                      <UserPlus className="h-7 w-7 text-primary" />
                    </div>
                    <div>
                      <div className="font-semibold text-lg">
                        Join Existing Organization
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Connect with your team's account
                      </div>
                    </div>
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {!isLogin && signupMode && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={resetSignupMode}
                      className="mb-2 hover:bg-accent"
                    >
                      ← Back to options
                    </Button>
                  )}

                  {!isLogin && signupMode === "create" && (
                    <div className="space-y-2">
                      <Label htmlFor="organizationEmail" className="text-sm font-medium">
                        Organization Email
                      </Label>
                      <Input
                        id="organizationEmail"
                        type="email"
                        placeholder="organization@example.com"
                        value={formData.organizationEmail}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            organizationEmail: e.target.value,
                          })
                        }
                        className="h-11"
                        required
                      />
                    </div>
                  )}

                  {signupMode === "join" ? (
                    <div className="space-y-2">
                      <Label htmlFor="organizationSelect" className="text-sm font-medium">
                        Select Organization
                      </Label>
                      <Select
                        value={formData.organizationName}
                        onValueChange={(value) =>
                          setFormData({ ...formData, organizationName: value })
                        }
                        required
                      >
                        <SelectTrigger className="h-11">
                          <SelectValue placeholder="Choose your organization" />
                        </SelectTrigger>
                        <SelectContent>
                          {organizations.map((org: any) => (
                            <SelectItem key={org.id} value={org.name}>
                              {org.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Label htmlFor="organizationName" className="text-sm font-medium">
                        Organization Name
                      </Label>
                      <Input
                        id="organizationName"
                        type="text"
                        placeholder="Your organization name"
                        value={formData.organizationName}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            organizationName: e.target.value,
                          })
                        }
                        className="h-11"
                        required
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="organizationPassword" className="text-sm font-medium">
                      Organization Password
                    </Label>
                    <Input
                      id="organizationPassword"
                      type="password"
                      placeholder="••••••••"
                      value={formData.organizationPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          organizationPassword: e.target.value,
                        })
                      }
                      className="h-11"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="username" className="text-sm font-medium">
                      Username
                    </Label>
                    <Input
                      id="username"
                      type="text"
                      placeholder="Your username"
                      value={formData.username}
                      onChange={(e) =>
                        setFormData({ ...formData, username: e.target.value })
                      }
                      className="h-11"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="userPassword" className="text-sm font-medium">
                      User Password
                    </Label>
                    <Input
                      id="userPassword"
                      type="password"
                      placeholder="••••••••"
                      value={formData.userPassword}
                      onChange={(e) =>
                        setFormData({ ...formData, userPassword: e.target.value })
                      }
                      className="h-11"
                      required
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-12 text-base font-medium transition-all hover:scale-105" 
                    disabled={isPending}
                  >
                    {isPending ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        {isLogin
                          ? "Logging in..."
                          : signupMode === "create"
                            ? "Creating..."
                            : "Joining..."}
                      </>
                    ) : (
                      <>
                        {isLogin
                          ? "Log in to Dashboard"
                          : signupMode === "create"
                            ? "Create Organization"
                            : "Join Organization"}
                      </>
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Monitor energy and water consumption for a sustainable future
          </p>
        </div>
      </div>
    </div>
  );
}
