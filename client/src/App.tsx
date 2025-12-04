import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import NotFound from "@/pages/not-found";
import Onboarding from "@/pages/onboarding";
import RecordingStudio from "@/pages/recording-studio";
import VideoEditor from "@/pages/video-editor";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Onboarding} />
      <Route path="/record" component={RecordingStudio} />
      <Route path="/editor" component={VideoEditor} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" storageKey="auditionkit-theme">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
