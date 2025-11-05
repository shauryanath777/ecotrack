import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import EnterData from "@/pages/enter-data";
import Goals from "@/pages/goals";
import Analysis from "@/pages/analysis";
import Forecasts from "@/pages/forecasts";
import Leaderboard from "@/pages/leaderboard";

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b bg-background">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          </header>
          <main className="flex-1 overflow-y-auto bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/dashboard">
        <AuthenticatedLayout>
          <Dashboard />
        </AuthenticatedLayout>
      </Route>
      <Route path="/enter-data">
        <AuthenticatedLayout>
          <EnterData />
        </AuthenticatedLayout>
      </Route>
      <Route path="/goals">
        <AuthenticatedLayout>
          <Goals />
        </AuthenticatedLayout>
      </Route>
      <Route path="/analysis">
        <AuthenticatedLayout>
          <Analysis />
        </AuthenticatedLayout>
      </Route>
      <Route path="/forecasts">
        <AuthenticatedLayout>
          <Forecasts />
        </AuthenticatedLayout>
      </Route>
      <Route path="/leaderboard">
        <AuthenticatedLayout>
          <Leaderboard />
        </AuthenticatedLayout>
      </Route>
      <Route>
        <Redirect to="/" />
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
