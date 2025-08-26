import { useState, useEffect } from "react";
import { Github, RefreshCw, Upload, ExternalLink, GitBranch } from "lucide-react";
import { useAuth } from "@clerk/clerk-react";

interface GitHubModelProps {
  projectId?: number | string;
  clerkId?: string;
}

export default function GitHubModel({ projectId, clerkId }: GitHubModelProps) {
  const [zipUrl, setZipUrl] = useState("");
  const [repoName, setRepoName] = useState("");
  const [repoUrl, setRepoUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { getToken } = useAuth();
 
  const [isConnectingProject, setIsConnectingProject] = useState<boolean>(false);
  const [isUpdatingProject, setIsUpdatingProject] = useState<boolean>(false);
  const [projectConnected, setProjectConnected] = useState<boolean>(false);

  const GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID;
  const BASE_URL = import.meta.env.VITE_BASE_URL;
  
  const ENDPOINTS = {
    queueSubmit: `${BASE_URL}/api/github/getRepoUrl`,
    projectUrl: `${BASE_URL}/api/projects/getprojecturl`,
  };

  // Fetch project's ZIP URL and suggested repo name
  const fetchProjectZip = async () => {
    if (!projectId || !clerkId) return;
    
    try {
      setErrorMessage(null);
      const token = await getToken();
      const res = await fetch(ENDPOINTS.projectUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ projectId, clerkId }),
      });
      
      if (!res.ok) {
        throw new Error(`Failed to fetch project data (${res.status})`);
      }
      
      const data: { url?: string; projectName?: string } = await res.json();
      
      if (data.url) setZipUrl(data.url);
      if (data.projectName) setRepoName(data.projectName);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load project";
      setErrorMessage(msg);
    }
  };

  // Handle GitHub OAuth login
  const handleLogin = async () => {
    if (!GITHUB_CLIENT_ID || !clerkId) {
      setErrorMessage("Configuration error");
      return;
    }

    const state = { clerkId };
    const userData = JSON.stringify(state);
    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&scope=read:user repo workflow&state=${encodeURIComponent(userData)}`;
    
    window.location.href = githubAuthUrl;
  };

  // Handle project connection/upload
  const handleProjectSubmit = async (isUpdate = false) => {
    if (!zipUrl.trim() || !repoName.trim() || !clerkId) {
      setErrorMessage("Missing required data");
      return;
    }

    if (isUpdate) {
      setIsUpdatingProject(true);
    } else {
      setIsConnectingProject(true);
    }

    try {
      setErrorMessage(null);
      
      const requestBody = {
        zipUrl,
        reponame: repoName.trim(),
        clerkId,
      };

      const response = await fetch(ENDPOINTS.queueSubmit, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || `${isUpdate ? "Update" : "Upload"} failed`);
      }

      const data = await response.json();

      if (data.repourl) {
        setRepoUrl(data.repourl);
        setProjectConnected(true);
      }

      alert(`✅ Project ${isUpdate ? "updated" : "connected"} successfully!`);
      
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error occurred";
      setErrorMessage(`Failed to ${isUpdate ? "update" : "connect"} project: ${message}`);
    } finally {
      setIsConnectingProject(false);
      setIsUpdatingProject(false);
    }
  };

  // Fetch project zip when props become available
  useEffect(() => {
    if (projectId && clerkId) {
      fetchProjectZip();
    }
  }, [projectId, clerkId]);

  // Copy to clipboard helper
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert("✅ Copied to clipboard");
    } catch (err) {
      alert("❌ Failed to copy to clipboard");
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="bg-white text-gray-900">
        <div className="max-w-screen-2xl border border-gray-200 rounded-lg overflow-hidden">
          <main className="flex-1 p-6 lg:p-8 bg-white">
            <div className="w-full mx-auto">
              {/* Header */}
              <div className="flex items-start justify-between mb-8">
                <div>
                  <h1 className="text-2xl lg:text-3xl font-semibold">GitHub</h1>
                  <p className="text-gray-600 mt-1">Sync your project with GitHub for collaboration.</p>
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800 text-sm">{errorMessage}</p>
                  <button 
                    onClick={() => setErrorMessage(null)}
                    className="mt-2 text-red-600 text-xs underline hover:no-underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* GitHub Account Connection Section */}
              <section className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-medium flex items-center gap-2">
                      <Github className="w-5 h-5" /> GitHub Account
                    </h2>
                    <p className="text-gray-600 mt-1 text-sm">Connect your GitHub account to enable project migration.</p>
                  </div>

                  <button
                    onClick={handleLogin}
                    className="inline-flex items-center gap-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 px-4 py-2 rounded-md text-sm font-medium transition"
                  >
                    <Github className="w-4 h-4" /> Connect with GitHub
                  </button>
                </div>
              </section>

              {/* Connect Project Section */}
              {projectConnected ? (
                <section className="bg-white border border-green-200 rounded-lg p-6 mb-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        Project
                        <span className="bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-full">Connected</span>
                      </h3>
                      <p className="text-gray-600 text-sm mt-1">Your project is synced with GitHub.</p>
                    </div>
                    
                    <div className="flex gap-3">
                      {repoUrl && (
                        <a
                          href={repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-medium px-3 py-2 rounded-md transition"
                        >
                          <ExternalLink className="w-4 h-4" /> View on GitHub
                        </a>
                      )}
                      
                      <button
                        onClick={() => handleProjectSubmit(true)}
                        disabled={isUpdatingProject}
                        className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white transition"
                      >
                        <RefreshCw className={`w-4 h-4 ${isUpdatingProject ? 'animate-spin' : ''}`} />
                        {isUpdatingProject ? "Updating..." : "Update Project"}
                      </button>
                    </div>
                  </div>
                </section>
              ) : (
                <section className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-medium">Connect Project</h2>
                      <p className="text-gray-600 mt-1 text-sm">
                        Migrate your project to GitHub repository.
                      </p>
                    </div>

                    <button
                      onClick={() => handleProjectSubmit(false)}
                      disabled={isConnectingProject}
                      className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium bg-gray-900 text-white hover:bg-black disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                    >
                      <Upload className={`w-4 h-4 ${isConnectingProject ? 'animate-pulse' : ''}`} />
                      {isConnectingProject ? "Connecting..." : "Connect Project"}
                    </button>
                  </div>
                </section>
              )}

              {/* Project Configuration */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Repository Settings</h3>
                  
                  <div>
                    <label htmlFor="repoName" className="block text-sm font-medium text-gray-700 mb-2">
                      Repository Name
                    </label>
                    <input
                      id="repoName"
                      type="text"
                      className="w-full p-3 rounded-md bg-white border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="my-awesome-project"
                      value={repoName}
                      onChange={(e) => setRepoName(e.target.value)}
                    />
                  </div>
                </div>

                {/* Clone Repository Section */}
                {repoUrl && (
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold mb-2">Clone Repository</h3>
                    <p className="text-gray-600 text-sm mb-4">Copy this URL to clone your repository locally.</p>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={`${repoUrl}.git`}
                        className="flex-1 bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-gray-800 text-sm focus:outline-none"
                      />
                      <button
                        onClick={() => copyToClipboard(`${repoUrl}.git`)}
                        className="inline-flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-md text-gray-800 text-sm hover:bg-gray-50 transition"
                        title="Copy to clipboard"
                      >
                        <GitBranch className="w-4 h-4" /> Copy
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}