import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

const ErrorBanner = ({ message, onRetry }: ErrorBannerProps) => (
  <div className="max-w-7xl mx-auto px-6 py-16 text-center space-y-4">
    <AlertTriangle className="w-12 h-12 text-warning mx-auto" />
    <h2 className="text-xl font-semibold text-foreground">Something went wrong</h2>
    <p className="text-muted-foreground max-w-md mx-auto">{message}</p>
    {onRetry && (
      <Button onClick={onRetry} variant="outline">
        <RefreshCw className="w-4 h-4 mr-2" />
        Retry
      </Button>
    )}
  </div>
);

export default ErrorBanner;
