import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CloudUpload, FileText, Loader2 } from "lucide-react";
import { uploadCsv, fetchStatus } from "@/lib/api";
import { invalidateDashboardQueries } from "@/hooks/useApi";

const UploadPage = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mountedRef = useRef(true);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopPolling();
    };
  }, [stopPolling]);

  const pollStatus = useCallback(() => {
    pollingRef.current = setInterval(async () => {
      if (!mountedRef.current) return;
      try {
        const status = await fetchStatus();
        if (!mountedRef.current) return;
        if (status.status === "ready") {
          stopPolling();
          invalidateDashboardQueries();
          navigate("/dashboard", { replace: true });
        } else if (status.status === "error") {
          stopPolling();
          setProcessing(false);
          setError(status.message || "Analysis failed. Please try again.");
        }
      } catch {
        // Keep polling on network errors
      }
    }, 3000);
  }, [navigate, stopPolling]);

  const handleFile = useCallback(
    async (selectedFile: File) => {
      setError(null);
      setFile(selectedFile);
      try {
        const result = await uploadCsv(selectedFile);
        if (result.status === "cached") {
          invalidateDashboardQueries();
          navigate("/dashboard", { replace: true });
        } else {
          setProcessing(true);
          pollStatus();
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed");
      }
    },
    [navigate, pollStatus],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped && dropped.name.endsWith(".csv")) {
        handleFile(dropped);
      } else {
        setError("Please upload a CSV file");
      }
    },
    [handleFile],
  );

  const onFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0];
      if (selected) handleFile(selected);
    },
    [handleFile],
  );

  if (processing) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] space-y-6 px-6">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <div className="text-center space-y-2">
          <h2 className="text-xl font-semibold text-foreground">Analysing supply chain data</h2>
          <p className="text-sm text-muted-foreground">
            {file ? `Processing ${file.name}...` : "Processing..."}
          </p>
        </div>
        <div className="w-64 h-1.5 bg-secondary rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full animate-[pulse_2s_ease-in-out_infinite] w-2/3" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] space-y-8 px-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-foreground">SupplySense</h1>
        <p className="text-muted-foreground">
          Upload a CSV of supply chain data for AI-powered disruption analysis
        </p>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`w-full max-w-md border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer ${
          dragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50"
        }`}
        onClick={() => document.getElementById("csv-input")?.click()}
      >
        <CloudUpload
          className={`w-10 h-10 mx-auto mb-3 ${
            dragging ? "text-primary" : "text-muted-foreground"
          }`}
        />
        <p className="text-sm text-foreground font-medium">
          {file ? file.name : "Drag & drop a CSV file here"}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          or click to browse — max 5MB
        </p>
        <input
          id="csv-input"
          type="file"
          accept=".csv"
          className="hidden"
          onChange={onFileInput}
        />
      </div>

      {error && (
        <div className="text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-lg px-4 py-3 max-w-md">
          {error}
        </div>
      )}

      <a
        href="/sample_supply_chain.csv"
        download
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <FileText className="w-4 h-4" />
        Download sample CSV
      </a>
    </div>
  );
};

export default UploadPage;
