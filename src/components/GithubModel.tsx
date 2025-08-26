import { useState, useEffect } from "react";
import { Github, RefreshCw, Upload, ExternalLink, User, LogOut, GitBranch, Wrench } from "lucide-react";
import GitHubOrgDropdown from "./GitHubDropdown";
import { useAuth } from "@clerk/clerk-react";

// Types
interface GitHubUser {
  login: string;
  avatar_url: string;
  html_url: string;
  name?: string;
}

// NOTE: Frontend-only GitHub integration modal (light mode)
// - Contains placeholders for backend endpoints to integrate Azure Functions
// - Expects an HTTPS .zip URL exported by your backend for migration
interface GitHubModelProps {
  projectId?: number | string;
  clerkId?: string;
}

export default function GitHubModel({ projectId, clerkId }: GitHubModelProps) {
  // State management
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [zipUrl, setZipUrl] = useState("");
  const [repoName, setRepoName] = useState("");
  const [username, setUsername] = useState<string | null>(null);
  const [repoUrl, setRepoUrl] = useState<string | null>(null);
  const [connected, setConnected] = useState<boolean>(false);
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { getToken } = useAuth();
 
  // Loading states
  const [isConnectingProject, setIsConnectingProject] = useState<boolean>(false);
  const [isUpdatingProject, setIsUpdatingProject] = useState<boolean>(false);
  const [isConnectingGitHub, setIsConnectingGitHub] = useState<boolean>(false);

  // Project connection state
  const [projectConnected, setProjectConnected] = useState<boolean>(false);

  // === Backend integration configuration ===
  const GITHUB_CLIENT_ID = import.meta.env.VITE_GITHUB_CLIENT_ID;
  const GITHUB_BASE = import.meta.env.VITE_GH_BASE; // e.g. https://<yourapp>.azurewebsites.net
  const BASE_URL = import.meta.env.VITE_BASE_URL; // backend base for project zip
  
  const ENDPOINTS = {
    information: `${GITHUB_BASE}/api/myinformation`,
    queueSubmit: `https://yogeshguraniazuretest-cqdzdzbrfxfhfsea.centralindia-01.azurewebsites.net/api/queuesubmit`,
    githubAuth: `${GITHUB_BASE}/api/githubauth`, // Your GitHub OAuth callback endpoint
  };

  // Fetch project's ZIP URL and suggested repo name
  const fetchProjectZip = async () => {
    if (!projectId || !clerkId) {
      return;
    }
    try {
      setErrorMessage(null);
      const token = await getToken();
      const res = await fetch(`${BASE_URL}/api/projects/getprojecturl`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ projectId, clerkId }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Failed to fetch project zip url (${res.status})`);
      }
      const data: { url?: string; projectName?: string } = await res.json();
      console.log("✨ The project name and URL is ", data);
      if (data.url) setZipUrl(data.url);
      if (data.projectName) setRepoName(data.projectName);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error fetching project zip";
      console.error("fetchProjectZip error:", err);
      setErrorMessage(msg);
    }
  };

  // Handle GitHub account disconnect
  const handleDisconnect = async () => {
    try {
      // Clear frontend state
      setUser(null);
      setUsername(null);
      setConnected(false);
      setProjectConnected(false);
      setRepoUrl(null);

      // Optional: Call backend to clear session/cookies
      try {
        await fetch(`${GITHUB_BASE}/api/disconnect`, {
          method: "POST",
          credentials: "include",
        });
      } catch (e) {
        console.log("Backend disconnect call failed, but continuing with local cleanup");
      }

      alert("Successfully disconnected from GitHub");
    } catch (err) {
      console.error("Disconnect error:", err);
      alert("Failed to disconnect");
    }
  };

  // Handle project connection/upload
  const handleProjectSubmit = async (isUpdate = false) => {
    if (!username) {
      alert("Please connect your GitHub account first");
      return;
    }

    if (!zipUrl.trim() || !repoName.trim()) {
      alert("Please provide both ZIP URL and repository name");
      return;
    }

    if (isUpdate) {
      setIsUpdatingProject(true);
    } else {
      setIsConnectingProject(true);
    }

    try {
      setErrorMessage(null);
      // Submit to Azure queue endpoint
      const response = await fetch(ENDPOINTS.queueSubmit, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          zipUrl: zipUrl.trim(),
          repoName: repoName.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || `${isUpdate ? "Update" : "Upload"} failed`);
      }

      const data = await response.json().catch(() => ({}));
      console.log(`${isUpdate ? "Update" : "Upload"} response:`, data);

      if (data.repoUrl) setRepoUrl(data.repoUrl);
      setConnected(true);
      setProjectConnected(true);

      alert(`✅ ${isUpdate ? "Update" : "Upload"} successful`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      console.error(`${isUpdate ? "Update" : "Upload"} error:`, err);
      setErrorMessage(message);
      alert(`❌ ${isUpdate ? "Update" : "Upload"} failed: ${message}`);
    } finally {
      if (isUpdate) {
        setIsUpdatingProject(false);
      } else {
        setIsConnectingProject(false);
      }
    }
  };

  const handleOrgSelect = (org: string): void => {
    console.log("Selected org:", org);
    setShowDropdown(false);
  };

  // Handle GitHub OAuth login
  const handleLogin = async () => {
    if (!GITHUB_CLIENT_ID) {
      alert("GitHub Client ID not configured");
      return;
    }

    setIsConnectingGitHub(true);
    
    try {
      // Create OAuth URL for GitHub
      const redirectUri = "https://yogeshguraniazuretest-cqdzdzbrfxfhfsea.centralindia-01.azurewebsites.net/api/githubauth";
      const scope = encodeURIComponent("repo user");
      const state = Math.random().toString(36).substring(2, 15);
      
      const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}&state=${state}`;
      
      // Store state for verification (in real app, you'd want more secure state management)
      sessionStorage.setItem('github_oauth_state', state);
      
      // Open popup window for OAuth
      const popup = window.open(
        githubAuthUrl, 
        "github-oauth", 
        "width=600,height=700,left=" + (window.screen.width / 2 - 300) + ",top=" + (window.screen.height / 2 - 350)
      );

      // Listen for popup messages
      const checkPopup = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkPopup);
          setIsConnectingGitHub(false);
          // Check if authentication was successful
          setTimeout(() => {
            fetchUserInfo();
          }, 1000);
        }
      }, 1000);

      // Listen for messages from popup (if your auth endpoint posts back)
      const messageListener = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        
        if (event.data.type === 'GITHUB_AUTH_SUCCESS') {
          popup?.close();
          clearInterval(checkPopup);
          window.removeEventListener('message', messageListener);
          setIsConnectingGitHub(false);
          fetchUserInfo();
        } else if (event.data.type === 'GITHUB_AUTH_ERROR') {
          popup?.close();
          clearInterval(checkPopup);
          window.removeEventListener('message', messageListener);
          setIsConnectingGitHub(false);
          alert('GitHub authentication failed: ' + event.data.error);
        }
      };

      window.addEventListener('message', messageListener);

    } catch (error) {
      console.error("Login error:", error);
      setIsConnectingGitHub(false);
      alert("Failed to initiate GitHub login");
    }
  };

  // Fetch GitHub user info
  const fetchUserInfo = async () => {
    try {
      // Backend: returns connected GitHub user (reads stored token)
      const response = await fetch(ENDPOINTS.information, {
        method: "GET",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Not authenticated");
      }

      const data = await response.json();
      console.log("GitHub user data:", data);

      setUser(data);
      setUsername(data.login);
      setConnected(true);
      setIsConnectingGitHub(false);
    } catch (err) {
      console.error("Error fetching GitHub user:", err);
      setUser(null);
      setUsername(null);
      setConnected(false);
      setProjectConnected(false);
      setIsConnectingGitHub(false);
    }
  };

  // Initial load: check if already authenticated on backend (cookie on Azure domain)
  useEffect(() => {
    fetchUserInfo();
  }, []);

  // Fetch project zip when props become available
  useEffect(() => {
    fetchProjectZip();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, clerkId]);

  // Copy to clipboard helper
  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert("✅ Copied to clipboard");
    } catch (err) {
      console.error("Failed to copy:", err);
      alert("❌ Failed to copy to clipboard");
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto">
      <div className="bg-white text-gray-900">
        <div className="max-w-screen-2xl flex flex-col lg:flex-row border border-gray-200 rounded-lg overflow-hidden">
          {/* Main content */}
          <main className="flex-1 p-6 lg:p-8 bg-white">
            <div className="w-full mx-auto">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl lg:text-3xl font-semibold">GitHub</h1>
                  <p className="text-gray-600 mt-1">Sync your project with GitHub for collaboration.</p>
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800 text-sm">{errorMessage}</p>
                  <button 
                    onClick={() => setErrorMessage(null)}
                    className="mt-2 text-red-600 text-xs underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Sections container */}
              <div className="mt-8 space-y-8">
                {/* GitHub Account Connection Section - Show first */}
                {username && user ? (
                  <section className="bg-white border border-green-200 rounded-lg p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-medium flex items-center gap-2">
                          <User className="w-4 h-4" /> Connected Account
                          <span className="bg-green-600/10 text-green-700 text-xs font-medium px-2 py-0.5 rounded-full">Connected</span>
                        </h3>
                        <p className="text-gray-600 mt-1 text-sm">Your GitHub account is connected and ready.</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <a
                          href={user.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 border border-gray-200 hover:bg-gray-50 text-gray-700 px-3 py-2 rounded-md text-sm transition"
                        >
                          <img src={user.avatar_url} alt={`${username}'s avatar`} className="w-6 h-6 rounded-full" />
                          <span className="font-medium">{username}</span>
                          <ExternalLink className="w-4 h-4" />
                        </a>

                        <button
                          onClick={handleDisconnect}
                          className="inline-flex items-center gap-2 border border-gray-200 hover:bg-gray-50 text-gray-700 px-3 py-2 rounded-md text-sm transition"
                        >
                          <LogOut className="w-4 h-4" /> Disconnect
                        </button>
                      </div>
                    </div>
                  </section>
                ) : (
                  <section className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-medium flex items-center gap-2">
                          <Github className="w-4 h-4" /> GitHub Account
                        </h2>
                        <p className="text-gray-600 mt-1 text-sm">Connect your GitHub account to enable migration.</p>
                      </div>

                      <button
                        onClick={handleLogin}
                        disabled={isConnectingGitHub}
                        className="inline-flex items-center gap-2 border border-gray-300 bg-white hover:bg-gray-50 disabled:bg-gray-100 text-gray-800 px-4 py-2 rounded-md text-sm font-medium transition hover:cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Github className="w-4 h-4" /> {isConnectingGitHub ? "Connecting..." : "Connect with GitHub"}
                      </button>
                    </div>
                  </section>
                )}

                {/* Connect Project Section */}
                {projectConnected ? (
                  <section className="bg-white border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                          Project
                          <span className="bg-green-600/10 text-green-700 text-xs font-medium px-2 py-0.5 rounded-full">Connected</span>
                        </h3>
                        <p className="text-gray-600 text-sm mt-1 max-w-md">Your project is synced with GitHub.</p>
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
                          disabled={isUpdatingProject || !username}
                          className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white transition"
                        >
                          <RefreshCw className="w-4 h-4" />
                          <span>{isUpdatingProject ? "Updating..." : "Update Project"}</span>
                        </button>
                      </div>
                    </div>
                  </section>
                ) : (
                  <section className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div>
                        <h2 className="text-lg font-medium">Connect Project</h2>
                        <p className="text-gray-600 mt-1 max-w-[680px] text-sm">Connect your project to your GitHub account.</p>
                      </div>

                      <div className="flex flex-col items-start gap-2 relative">
                        <button
                          onClick={() => handleProjectSubmit(false)}
                          disabled={isConnectingProject || !username}
                          className="inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium bg-gray-900 text-white hover:bg-black disabled:bg-gray-300 disabled:text-white/80 hover:cursor-pointer disabled:cursor-not-allowed transition"
                        >
                          <Upload className="w-4 h-4" />
                          <span>{isConnectingProject ? "Connecting..." : "Connect Project"}</span>
                        </button>

                        {showDropdown && (
                          <GitHubOrgDropdown />
                        )}
                      </div>
                    </div>
                  </section>
                )}
              </div>

              {/* Project Configuration Section */}
              <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-4">
                  <h3 className="text-lg font-semibold mb-3 inline-flex items-center gap-2">
                    <Wrench className="w-4 h-4" /> Migration Settings
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="zipUrl" className="block text-sm font-medium text-gray-700 mb-1">
                        ZIP File URL
                      </label>
                      <input
                        id="zipUrl"
                        type="url"
                        className="w-full p-2.5 rounded-md bg-white border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="https://example.com/project.zip"
                        value={zipUrl}
                        onChange={(e) => setZipUrl(e.target.value)}
                      />
                      <p className="text-xs text-gray-500 mt-1">Provide an HTTPS .zip of your generated project.</p>
                    </div>

                    <div>
                      <label htmlFor="repoName" className="block text-sm font-medium text-gray-700 mb-1">
                        Repository Name
                      </label>
                      <input
                        id="repoName"
                        type="text"
                        className="w-full p-2.5 rounded-md bg-white border border-gray-300 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="my-awesome-project"
                        value={repoName}
                        onChange={(e) => setRepoName(e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Clone Repository Section */}
                {repoUrl && (
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <h3 className="text-lg font-semibold mb-2">Clone Repository</h3>
                    <p className="text-gray-600 text-sm mb-3">Copy this repository URL to clone locally.</p>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={`${repoUrl}.git`}
                        className="flex-1 bg-white border border-gray-300 rounded-md px-3 py-2 text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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