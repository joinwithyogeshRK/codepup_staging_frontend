import React from "react";
import { useAuth } from "@clerk/clerk-react";

type Toast = {
  id: string;
  message: string;
  type: "success" | "error";
  duration?: number;
};

type BlankAppProps = {
  projectId: number | null | undefined;
};

const BlankApp: React.FC<BlankAppProps> = ({ projectId }) => {
  const { getToken } = useAuth();
  const [isActivating, setIsActivating] = React.useState(false);
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const showToast = (message: string, type: "success" | "error", duration: number = 4000) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: Toast = { id, message, type, duration };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration);
  };

  const handleActivate = async () => {
    if (!projectId) {
      showToast("Missing project id", "error");
      return;
    }
    try {
      setIsActivating(true);
      const token = await getToken();
      const baseUrl = import.meta.env.VITE_BASE_URL;
      const res = await fetch(`${baseUrl}/api/container/open`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ projectId }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `HTTP ${res.status}`);
      }

      showToast("✅ Your preview will be shown shortly. Please wait...", "success");
      setTimeout(() => {
        window.location.reload();
      }, 15000);

    } catch (e) {
      const msg = e instanceof Error ? e.message : "Activation failed";
      showToast(msg, "error");
    } finally {
      setIsActivating(false);
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-placeholder relative">
      {/* Toasts */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg ${
              toast.type === "success"
                ? "bg-green-50 border border-green-200 text-green-800"
                : "bg-red-50 border border-red-200 text-red-800"
            }`}
          >
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        ))}
      </div>

      <div className="text-center max-w-2xl px-4">
        <h3 className="text-4xl font-semibold text-strong mb-2">
          Your agent is sleeping.<br />
          Chat with Codepup and modify your project to activate our agent
        </h3>
        <button
          onClick={handleActivate}
          disabled={isActivating}
          className={`mt-3 inline-flex items-center justify-center px-4 py-2 rounded-md hover:cursor-pointer text-white ${
            isActivating ? "bg-blue-300 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
          } transition-colors`}
        >
          {isActivating ? "Activating..." : "Activate Agent"}
        </button>
      </div>
    </div>
  );
};

export default BlankApp;

