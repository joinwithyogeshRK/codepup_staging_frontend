// components/ChatPage.tsx - COMBINED WITH ALL FUNCTIONALITIES

import React, { useContext, useEffect, useState, useCallback, useRef } from "react";
import { MyContext } from "../context/FrontendStructureContext";
import ReactMarkdown from 'react-markdown'; // For rendering markdown in chat messages
import remarkGfm from 'remark-gfm'; // GitHub Flavored Markdown support
import {
  Send,
  Code,
  Loader2,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  Activity,
  Clock,
  FileText,
  Database,
  Palette,
  Monitor,
  Rocket, // Added for deploy button
  CheckCircle, // Added for success states
  Plus, // Added for image upload
} from "lucide-react";
import { 
  StreamingCodeDisplay, 
  FileCompletionTracker 
} from "./streaming";
import { useChatPageState, useChatPageLogic } from "../hooks/chatpage_hooks";
import { v4 as uuidv4 } from "uuid";
import CopyLinkButton from "../components/CopyToClip";
import type { ContextValue } from "../types/index";
// Close upload menu when clicking outside

const ChatPage: React.FC = () => {
  const context = useContext(MyContext);
  const { value } = context as ContextValue;
  
  // Use custom hooks for state and logic
  const state = useChatPageState();
  const logic = useChatPageLogic(state);

  // Enhanced iframe refresh state
  const [iframeKey, setIframeKey] = useState(0);
  const [isIframeLoading, setIsIframeLoading] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState(Date.now());
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [shareAbleUrl, setShareAbleUrl] = useState("");

  // Deploy state
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploymentUrl, setDeploymentUrl] = useState<string | null>(null);
  const [deployError, setDeployError] = useState<string | null>(null);
  const [lastDeployTime, setLastDeployTime] = useState<Date | null>(null);

const {
  // State
  messages,
  prompt,
  isLoading,
  previewUrl,
  error,
  projectStatus,
  isStreamingResponse,
  isServerHealthy,
  isRetrying,
  currentProject,
  isWorkflowActive,
  currentWorkflowStep,
  workflowProgress,
  workflowSteps,
  isNavigating,
  isStreamingGeneration,
  streamingProgress,
  streamingPhase,
  streamingMessage,
  streamingStats,
  showStreamingDetails,
  streamingCodeContent,
  generatedFiles,
  currentGeneratingFile,
  showCodeStream,
  currentProjectInfo,
  streamingData,
  isStreamingModification,
  isModifying,
  projectScope,
  selectedImages, setSelectedImages,
  fileInputRef,
  // NEW: Add asset state
  selectedAssets, setSelectedAssets,
  assetInputRef,
  uploadMode,
  clipboardImage, setClipboardImage,
  setPreviewUrl,
  setMessages,
  setError,
  showUploadMenu,
setShowUploadMenu,
} = state;

 const {
  // Functions
  scrollToBottom,
  clearConversation,
  stopWorkflow,
  handlePromptChange,
  handleSubmit,
  handleKeyPress,
  handlePaste,
  retryConnection,
  formatDuration,
  formatSpeed,
  messagesEndRef,
  projectId,
  passedUserId,
  clerkId,
  fromWorkflow,
  existingProject,
  scope,
  getWorkflowSteps,
  handleImageSelect,
  removeImage,
  clearSelectedImages,
  // NEW: Add asset functions
  handleAssetSelect,
  removeAsset,
  clearSelectedAssets,
 toggleUploadMenu,
selectUploadMode,
} = logic;
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showUploadMenu) {
        const target = event.target as Element;
        const uploadButton = target.closest('[data-upload-menu]');
        if (!uploadButton) {
          setShowUploadMenu(false);
          // Clear clipboard image when menu is closed
          if (clipboardImage) {
            setClipboardImage(null);
          }
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUploadMenu, setShowUploadMenu, clipboardImage, setClipboardImage]);

  // Debug effect for selectedAssets
  useEffect(() => {
    console.log('📁 selectedAssets state changed:', selectedAssets);
  }, [selectedAssets]);

  // Ensure iframe refreshes when previewUrl changes (new preview or deploy)
  useEffect(() => {
    if (previewUrl) {
      // Bump cache-busting so iframe reloads even if browser caches aggressively
      setLastRefreshTime(Date.now());
    }
  }, [previewUrl]);

  // Ensure iframe refreshes after a modification completes even if the URL stays identical
  useEffect(() => {
    if (!isStreamingModification && streamingData?.type === 'complete') {
      setLastRefreshTime(Date.now());
    }
  }, [isStreamingModification, streamingData?.type]);
  
  // Deploy function
  const handleDeploy = useCallback(async () => {
    if (!projectId) {
      setDeployError("No project ID available for deployment");
      return;
    }

    setIsDeploying(true);
    setDeployError(null);
    setDeploymentUrl(null);

    try {
      console.log(`🚀 Starting deployment for project: ${projectId}`);

      // Add deployment message to chat
      const deployMessage = {
        id: uuidv4(),
        type: "assistant" as const,
        content: `🚀 Starting deployment for project ${projectId}...`,
        timestamp: new Date(),
        workflowStep: "Deployment",
      };
      setMessages((prev: any) => [...prev, deployMessage]);

      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/api/design/build-and-deploy`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            projectId: projectId,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Deployment failed: ${response.statusText}`);
      }

      const deployedUrl = await response.json();

      setShareAbleUrl(deployedUrl);
      setDeploymentUrl(deployedUrl);
      setLastDeployTime(new Date());

      // Add success message to chat
      const successMessage = {
        id: uuidv4(),
        type: "assistant" as const,
        content: `✅ Deployment completed successfully! Your app is now live at: ${deployedUrl}`,
        timestamp: new Date(),
        workflowStep: "Deployment Complete",
      };
      setMessages((prev: any) => [...prev, successMessage]);

      // Update preview URL to the deployed URL
      setPreviewUrl(deployedUrl);
    } catch (error) {
      console.error("❌ Deployment failed:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown deployment error";
      setDeployError(errorMessage);

      // Add error message to chat
      const errorChatMessage = {
        id: uuidv4(),
        type: "assistant" as const,
        content: `❌ Deployment failed: ${errorMessage}`,
        timestamp: new Date(),
        workflowStep: "Deployment Error",
      };
      setMessages((prev: any) => [...prev, errorChatMessage]);
    } finally {
      setIsDeploying(false);
    }
  }, [projectId, setMessages, setPreviewUrl]);

  // Enhanced cache-busting URL generator
  const generateCacheBustingUrl = useCallback((baseUrl: string) => {
    if (!baseUrl) return baseUrl;

    const url = new URL(baseUrl);
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000000);

    // Remove existing cache busting parameters
    url.searchParams.delete("_t");
    url.searchParams.delete("_refresh");
    url.searchParams.delete("timestamp");
    url.searchParams.delete("cache");

    // Add new cache busting parameter
    url.searchParams.set("_t", `${timestamp}_${random}`);

    return url.toString();
  }, []);

  // Multiple iframe refresh techniques
  const forceIframeRefresh = useCallback(
    async (method: "key" | "src" | "location" | "all" = "all") => {
      console.log("🔄 Forcing iframe refresh with method:", method);
      setIsIframeLoading(true);

      if (!previewUrl) {
        setIsIframeLoading(false);
        return;
      }

      try {
        const iframe = iframeRef.current;

        if (method === "key" || method === "all") {
          // Method 1: Change React key to force remount
          setIframeKey((prev) => prev + 1);
          setLastRefreshTime(Date.now());
        }

        if (method === "src" || method === "all") {
          // Method 2: Update src with cache busting
          const cacheBustedUrl = generateCacheBustingUrl(previewUrl);
          setPreviewUrl(cacheBustedUrl);

          if (iframe) {
            iframe.src = cacheBustedUrl;
          }
        }

        if (method === "location" || method === "all") {
          // Method 3: Use contentWindow.location (if same origin)
          try {
            if (iframe && iframe.contentWindow) {
              const cacheBustedUrl = generateCacheBustingUrl(previewUrl);
              iframe.contentWindow.location.href = cacheBustedUrl;
            }
          } catch (e) {
            console.log("Cross-origin iframe, using src method only");
          }
        }

        // If using 'all' method, stagger the approaches
        if (method === "all") {
          setTimeout(() => {
            if (iframe) {
              // Force a second refresh with empty src first, then set new URL
              iframe.src = "";
              setTimeout(() => {
                const finalUrl = generateCacheBustingUrl(previewUrl);
                iframe.src = finalUrl;
                setPreviewUrl(finalUrl);
              }, 100);
            }
          }, 500);
        }
      } catch (error) {
        console.error("Error refreshing iframe:", error);
      }
    },
    [previewUrl, generateCacheBustingUrl, setPreviewUrl]
  );

  // Generate cache-busted preview URL
  const cacheBustedPreviewUrl = React.useMemo(() => {
    if (!previewUrl) return null;
    return generateCacheBustingUrl(previewUrl);
  }, [previewUrl, lastRefreshTime, generateCacheBustingUrl]);

  // Auto-scroll effect
  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  // Determine if we should show code stream prominently
  const shouldShowCodeStream =
    showCodeStream && (isStreamingGeneration || !previewUrl);

  // Determine if project is ready for deployment
  const canDeploy =
    projectId &&
    currentProject?.status === "ready" &&
    !isWorkflowActive &&
    !isStreamingGeneration &&
    !isModifying &&
    !isStreamingModification &&
    isServerHealthy !== false;

  return (
    <div className="w-full bg-gradient-to-br from-black via-neutral-950 to-black h-screen flex">
      {/* Chat Section - 25% width */}
      <div className="w-1/4 flex flex-col border-r border-slate-700/50">
        {/* Header */}
        <div className="bg-slate-black/50 backdrop-blur-sm border-b border-slate-700/50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <a href="/" className="text-xl font-semibold text-white">
                CodePup
              </a>
            </div>
            <div className="flex items-center gap-2">
              {/* Deploy Button */}
              <button
                onClick={handleDeploy}
                disabled={!canDeploy || isDeploying}
                className={`p-1.5 rounded transition-colors text-xs font-medium flex items-center gap-1 ${
                  canDeploy && !isDeploying
                    ? "bg-green-600 hover:bg-green-700 text-white"
                    : deploymentUrl
                    ? "bg-green-500/20 text-green-400 cursor-default"
                    : "bg-slate-600 text-slate-400 cursor-not-allowed"
                }`}
                title={
                  !projectId
                    ? "No project available"
                    : !canDeploy
                    ? "Project not ready for deployment"
                    : isDeploying
                    ? "Deployment in progress..."
                    : deploymentUrl
                    ? "Already deployed"
                    : "Deploy to production"
                }
              >
                {isDeploying ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Publish...
                  </>
                ) : deploymentUrl ? (
                  <>
                    <CheckCircle className="w-3 h-3" />
                    Live
                  </>
                ) : (
                  <>
                    <Rocket className="w-3 h-3" />
                    Publish
                  </>
                )}
              </button>
              <CopyLinkButton link={shareAbleUrl} />
              <button
                onClick={clearConversation}
                className="p-1.5 text-slate-400 hover:text-white transition-colors"
                title="Clear conversation"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              {(isStreamingGeneration || isWorkflowActive) && (
                <button
                  onClick={stopWorkflow}
                  className="p-1.5 text-red-400 hover:text-red-300 transition-colors"
                  title="Stop process"
                >
                  <Activity className="w-4 h-4" />
                </button>
              )}
              {isServerHealthy === false && (
                <button
                  onClick={retryConnection}
                  disabled={isRetrying}
                  className="p-1.5 text-red-400 hover:text-red-300 transition-colors"
                  title="Retry connection"
                >
                  {isRetrying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Deployment Status Bar */}
          {(deploymentUrl || deployError || lastDeployTime) && (
            <div className="mt-3 p-2 rounded-lg border">
              {deploymentUrl && (
                <div className="bg-green-500/10 border-green-500/20 border rounded p-2">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-3 h-3 text-green-400" />
                    <span className="text-xs font-medium text-green-400">
                      Production Deployed
                    </span>
                  </div>
                  <a
                    href={deploymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-green-300 hover:text-green-200 underline break-all"
                  >
                    {deploymentUrl}
                  </a>
                  {lastDeployTime && (
                    <div className="text-xs text-green-500 mt-1">
                      Deployed: {lastDeployTime.toLocaleTimeString()}
                    </div>
                  )}
                </div>
              )}

              {deployError && (
                <div className="bg-red-500/10 border-red-500/20 border rounded p-2">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertCircle className="w-3 h-3 text-red-400" />
                    <span className="text-xs font-medium text-red-400">
                      Deployment Error
                    </span>
                  </div>
                  <p className="text-xs text-red-300 break-words">
                    {deployError}
                  </p>
                  <button
                    onClick={() => setDeployError(null)}
                    className="text-xs text-red-400 hover:text-red-300 mt-1 underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Workflow Progress Section */}
        {isWorkflowActive && (
          <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border-b border-blue-500/20 p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <img
                  src="/main.png"
                  alt="CodePup Logo"
                  className="w-8 h-8 md:w-8 md:h-8 object-contain"
                />
                <span className="text-xs font-medium text-blue-400">
                  {projectScope === "frontend" ? "FRONTEND" : "FULLSTACK"}{" "}
                  APPLICATION GENERATION
                </span>
              </div>
              <span className="text-xs text-blue-300">{workflowProgress}%</span>
            </div>

            {/* Single Overall Progress Bar */}
            <div className="w-full bg-slate-800/50 rounded-full h-2 mb-3">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${workflowProgress}%` }}
              ></div>
            </div>

            {/* Current Step Info */}
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-medium text-purple-400">
                {currentWorkflowStep || "Initializing"}
              </span>
              {isWorkflowActive && (
                <div className="flex space-x-1">
                  <div className="w-1 h-1 bg-blue-400 rounded-full animate-pulse"></div>
                  <div
                    className="w-1 h-1 bg-blue-400 rounded-full animate-pulse"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                  <div
                    className="w-1 h-1 bg-blue-400 rounded-full animate-pulse"
                    style={{ animationDelay: "0.4s" }}
                  ></div>
                </div>
              )}
            </div>

            {/* Generated Files Display */}
            {(isStreamingGeneration || generatedFiles.length > 0) && (
              <div className="bg-gradient-to-r from-blue-50/20 to-purple-50/20 backdrop-blur-md rounded-xl p-3 border border-blue-200/30 shadow-lg">
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-100/20 rounded-lg flex items-center justify-center">
                      <FileText className="w-4 h-4 text-blue-300" />
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-white">
                        Generated Files
                      </h3>
                      <p className="text-xs text-slate-400">
                        {generatedFiles.filter((f) => f.isComplete).length} of{" "}
                        {generatedFiles.length} completed
                      </p>
                    </div>
                  </div>

                  {/* Mini progress ring */}
                  <div className="relative w-8 h-8">
                    <svg
                      className="w-8 h-8 transform -rotate-90"
                      viewBox="0 0 36 36"
                    >
                      <path
                        className="text-slate-600"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-blue-400"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeDasharray={`${
                          (generatedFiles.filter((f) => f.isComplete).length /
                            generatedFiles.length) *
                          100
                        }, 100`}
                        strokeLinecap="round"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-bold text-white">
                        {Math.round(
                          (generatedFiles.filter((f) => f.isComplete).length /
                            generatedFiles.length) *
                            100
                        )}
                        %
                      </span>
                    </div>
                  </div>
                </div>

                {/* Compact File List */}
                <div
                  className="grid grid-cols-1 gap-2 max-h-32 overflow-y-auto scrollbar-hide"
                  style={{
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                  }}
                >
                  <style>{`
            .scrollbar-hide::-webkit-scrollbar {
              display: none;
            }
          `}</style>

                  {generatedFiles.slice(0, 6).map((file, index) => (
                    <div
                      key={index}
                      className={`group relative p-2 rounded-lg border transition-all duration-300 ${
                        file.isComplete
                          ? "bg-green-500/20 border-green-400/30"
                          : file.filename === currentGeneratingFile
                          ? "bg-blue-500/20 border-blue-400/30 animate-pulse"
                          : "bg-slate-700/20 border-slate-600/30"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {/* Status Icon */}
                        <div className="relative">
                          {file.isComplete ? (
                            <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                              <svg
                                className="w-3 h-3 text-white"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                          ) : file.filename === currentGeneratingFile ? (
                            <div className="w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                          ) : (
                            <div className="w-5 h-5 bg-slate-500 rounded-full flex items-center justify-center">
                              <Clock className="w-3 h-3 text-slate-300" />
                            </div>
                          )}
                        </div>

                        {/* File Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs font-medium truncate ${
                                file.isComplete
                                  ? "text-green-300"
                                  : file.filename === currentGeneratingFile
                                  ? "text-blue-300"
                                  : "text-slate-300"
                              }`}
                            >
                              {file.filename.split("/").pop()}
                            </span>

                            {/* File type badge */}
                            <span
                              className={`px-1.5 py-0.5 text-xs rounded font-medium ${
                                file.filename.endsWith(".tsx") ||
                                file.filename.endsWith(".jsx")
                                  ? "bg-blue-400/20 text-blue-300"
                                  : file.filename.endsWith(".css")
                                  ? "bg-pink-400/20 text-pink-300"
                                  : file.filename.endsWith(".json")
                                  ? "bg-yellow-400/20 text-yellow-300"
                                  : "bg-slate-400/20 text-slate-300"
                              }`}
                            >
                              {file.filename.split(".").pop()?.toUpperCase()}
                            </span>
                          </div>

                          {/* Progress bar for current file */}
                          {file.filename === currentGeneratingFile && (
                            <div className="mt-1 w-full bg-blue-900/30 rounded-full h-1 overflow-hidden">
                              <div
                                className="h-full bg-blue-400 rounded-full animate-pulse"
                                style={{ width: "70%" }}
                              ></div>
                            </div>
                          )}
                        </div>

                        {/* Status indicator */}
                        <div className="text-xs">
                          {file.isComplete ? (
                            <span className="text-green-400">✓</span>
                          ) : file.filename === currentGeneratingFile ? (
                            <span className="text-blue-400">⚡</span>
                          ) : (
                            <span className="text-slate-500">⏳</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Show more indicator */}
                  {generatedFiles.length > 6 && (
                    <div className="text-center py-1 text-xs text-slate-400">
                      ... and {generatedFiles.length - 6} more files
                    </div>
                  )}
                </div>

                {/* Current file status */}
                {currentGeneratingFile && (
                  <div className="mt-2 pt-2 border-t border-slate-600/30 flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                    <span className="text-xs text-blue-300">
                      Creating:{" "}
                      <span className="font-medium">
                        {currentGeneratingFile.split("/").pop()}
                      </span>
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Server Status */}
        {isServerHealthy === false && (
          <div className="bg-red-500/10 border-b border-red-500/20 p-3">
            <div className="flex items-center gap-2 mb-1">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <span className="text-xs font-medium text-red-400">
                SERVER OFFLINE
              </span>
            </div>
            <p className="text-xs text-red-300">
              Cannot connect to backend server
            </p>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto hide-scrollbar p-4 space-y-4 flex flex-col">
          {/* Error Display */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
              <p className="text-red-400 text-sm break-words">{error}</p>
              {error.includes("Cannot connect") && (
                <button
                  onClick={retryConnection}
                  disabled={isRetrying}
                  className="mt-2 px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs rounded transition-colors disabled:opacity-50"
                >
                  {isRetrying ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin inline mr-1" />
                      Retrying...
                    </>
                  ) : (
                    "Retry Connection"
                  )}
                </button>
              )}
            </div>
          )}

          {/* Messages */}
          {messages.length === 0 &&
          (projectStatus === "loading" ||
            projectStatus === "fetching" ||
            isWorkflowActive ||
            isNavigating) ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="p-4 bg-slate-800/30 rounded-full mb-4">
                {isWorkflowActive ? (
                  <img
                    src="/main.png"
                    alt="CodePup Logo"
                    className="w-16 h-16 md:w-8 md:h-8 object-contain"
                  />
                ) : (
                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                )}
              </div>
              <h3 className="text-lg font-medium text-white mb-2">
                {isNavigating
                  ? "Preparing Workspace"
                  : isWorkflowActive
                  ? "Complete Application Generation"
                  : projectStatus === "fetching"
                  ? "Fetching Project"
                  : existingProject
                  ? "Loading Project"
                  : "Generating Code"}
              </h3>
              <p className="text-slate-400 max-w-sm text-sm break-words">
                {isNavigating
                  ? "Setting up your project workspace..."
                  : isWorkflowActive
                  ? `${currentWorkflowStep} • ${workflowProgress}% complete`
                  : projectStatus === "fetching"
                  ? "Fetching project details and deployment status..."
                  : existingProject
                  ? "Loading your project preview..."
                  : "We are generating code files please wait"}
              </p>
              {currentProject && (
                <div className="mt-3 text-xs text-slate-500 break-all max-w-full">
                  Project ID: {currentProject.id} • Status:{" "}
                  {currentProject.status}
                </div>
              )}
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="p-4 bg-slate-800/30 rounded-full mb-4">
                <Code className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">
                Ready to Chat
              </h3>
              <p className="text-slate-400 max-w-sm text-sm break-words">
                {currentProject && currentProject.status === "ready"
                  ? "Your project is ready! Start describing changes you'd like to make."
                  : fromWorkflow
                  ? "Complete application generation will start when you submit a prompt..."
                  : "Start describing your project or changes you'd like to make"}
              </p>
              {currentProject && (
                <div className="mt-3 text-xs text-slate-500 break-all max-w-full">
                  Project: {currentProject.name || currentProject.id}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Live Streaming Display */}
              {isStreamingModification && streamingData && (
                <div className="p-3 rounded-lg bg-gradient-to-r from-slate-800/80 to-slate-700/80 border border-slate-600/50 mr-4 mb-4">
                  {/* Header with live indicator */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-6 h-6 bg-blue-500/20 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-white">🔴 Live Stream</h3>
                      <p className="text-xs text-slate-300">
                        Real-time modification progress
                      </p>
                    </div>
                    <div className="text-xs text-slate-400">
                      {new Date(streamingData.timestamp).toLocaleTimeString()}
                    </div>
                  </div>

                  {/* Live Stream Output */}
                  <div className="bg-black/60 rounded-lg p-3 font-mono text-xs">
                    <div className="text-green-400 mb-2">
                      📡 Latest Event: {streamingData.type}
                    </div>

                    {/* Show raw streaming data */}
                    <div className="text-slate-300 whitespace-pre-wrap break-all max-h-32 overflow-y-auto">
                      {JSON.stringify(streamingData, null, 2)}
                    </div>

                    {/* Quick status line */}
                    <div className="mt-2 pt-2 border-t border-slate-600 text-blue-300">
                      <div>
                        Phase:{" "}
                        {streamingData.phase || streamingData.type || "Unknown"}
                      </div>
                      <div>
                        Message: {streamingData.message || "Processing..."}
                      </div>
                      {streamingData.percentage !== undefined && (
                        <div>
                          Progress: {Math.round(streamingData.percentage)}%
                        </div>
                      )}
                      {streamingData.currentFile && (
                        <div>File: {streamingData.currentFile}</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
              {messages
                .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
                .map((message) => (
                  <div
                    key={message.id}
                    className={`p-3 rounded-lg ${
                      message.type === "user"
                        ? "bg-blue-600/20 ml-4"
                        : "bg-slate-800/30 mr-4"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {message.workflowStep && (
                        <div className="mt-1 flex-shrink-0">
                          {message.workflowStep === "Design Generation" && (
                            <Palette className="w-3 h-3 text-blue-400" />
                          )}
                          {message.workflowStep === "Structure Planning" && (
                            <FileText className="w-3 h-3 text-green-400" />
                          )}
                          {message.workflowStep === "Backend Generation" && (
                            <Database className="w-3 h-3 text-purple-400" />
                          )}
                          {message.workflowStep === "Frontend Generation" && (
                            <Monitor className="w-3 h-3 text-orange-400" />
                          )}
                          {message.workflowStep === "Deployment" && (
                            <Rocket className="w-3 h-3 text-green-400" />
                          )}
                          {message.workflowStep === "Deployment Complete" && (
                            <CheckCircle className="w-3 h-3 text-green-400" />
                          )}
                          {message.workflowStep === "Deployment Error" && (
                            <AlertCircle className="w-3 h-3 text-red-400" />
                          )}
                        </div>
                      )}
                      <div className="text-white text-sm flex-1 min-w-0 overflow-hidden">
                        <div className="whitespace-pre-wrap break-words word-wrap-break-word overflow-wrap-anywhere">
                          {/* Render message content as markdown with custom styling */}
                          <ReactMarkdown 
                            remarkPlugins={[remarkGfm]}
                            components={{
                              // Links - blue with hover effect
                              a: ({children, ...props}) => (
                                <a 
                                  {...props} 
                                  className="text-blue-400 hover:text-blue-300 underline"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  {children}
                                </a>
                              ),
                              // Bold text - white and semibold
                              strong: ({children, ...props}) => (
                                <strong {...props} className="font-semibold text-white">
                                  {children}
                                </strong>
                              ),
                              // Headers - white with proper spacing
                              h1: ({children, ...props}) => (
                                <h1 {...props} className="text-lg font-bold text-white mb-2">
                                  {children}
                                </h1>
                              ),
                              h2: ({children, ...props}) => (
                                <h2 {...props} className="text-base font-semibold text-white mb-1">
                                  {children}
                                </h2>
                              ),
                              // Lists - bullet and numbered with spacing
                              ul: ({children, ...props}) => (
                                <ul {...props} className="list-disc list-inside mb-2 space-y-1">
                                  {children}
                                </ul>
                              ),
                              ol: ({children, ...props}) => (
                                <ol {...props} className="list-decimal list-inside mb-2 space-y-1">
                                  {children}
                                </ol>
                              ),
                              // Code - inline and block with dark background
                              code: ({children, className, ...props}) => {
                                const isInline = !className;
                                return isInline ? (
                                  <code {...props} className="bg-slate-700 px-1 py-0.5 rounded text-sm font-mono">
                                    {children}
                                  </code>
                                ) : (
                                  <code {...props} className="block bg-slate-700 p-2 rounded text-sm font-mono overflow-x-auto">
                                    {children}
                                  </code>
                                );
                              },
                              // Blockquotes - left border with italic text
                              blockquote: ({children, ...props}) => (
                                <blockquote {...props} className="border-l-4 border-slate-500 pl-4 italic text-slate-300">
                                  {children}
                                </blockquote>
                              ),
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        </div>
                        {message.isStreaming && (
                          <span className="inline-block w-2 h-4 bg-blue-500 ml-1 animate-pulse"></span>
                        )}
                      </div>
                      {message.isStreaming && (
                        <Loader2 className="w-3 h-3 text-slate-400 animate-spin mt-0.5 flex-shrink-0" />
                      )}
                    </div>
                    <span className="text-xs text-slate-400 mt-1 block">
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
     
<div className="p-4 bg-black/30 backdrop-blur-sm border-t border-slate-700/50">
  {/* File Preview Area - Shows images or assets based on upload mode */}
  {((uploadMode === 'images' && selectedImages.length > 0) || 
    (uploadMode === 'assets' && selectedAssets.length > 0)) && (
    <div className="mb-3 p-2 bg-slate-800/50 rounded-lg border border-slate-600/50">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-slate-300">
          {uploadMode === 'images' 
            ? `${selectedImages.length} image${selectedImages.length > 1 ? "s" : ""} selected`
            : `${selectedAssets.length} asset${selectedAssets.length > 1 ? "s" : ""} selected`
          }
        </span>
        <button
          onClick={() => uploadMode === 'images' ? clearSelectedImages() : clearSelectedAssets()}
          className="text-xs text-red-400 hover:text-red-300"
        >
          Clear all
        </button>
      </div>
      <div className="flex gap-2 overflow-x-auto">
        {uploadMode === 'images' ? (
          // Image previews
          selectedImages.map((image, index) => (
            <div key={index} className="relative flex-shrink-0">
              <img
                src={URL.createObjectURL(image)}
                alt={`Preview ${index + 1}`}
                className="w-12 h-12 object-cover rounded border border-slate-600"
              />
              <button
                onClick={() => removeImage(index)}
                className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-xs flex items-center justify-center"
              >
                ×
              </button>
            </div>
          ))
        ) : (
          // Asset previews
          selectedAssets.map((asset, index) => (
            <div key={index} className="relative flex-shrink-0">
              <div className="w-12 h-12 bg-slate-700 rounded border border-slate-600 flex items-center justify-center">
                {asset.type.startsWith('image/') ? (
                  <img
                    src={URL.createObjectURL(asset)}
                    alt={asset.name}
                    className="w-full h-full object-cover rounded"
                  />
                ) : (
                  <span className="text-xs text-slate-300 font-mono">
                    {asset.name.split('.').pop()?.toUpperCase() || 'FILE'}
                  </span>
                )}
              </div>
              <button
                onClick={() => removeAsset(index)}
                className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-xs flex items-center justify-center"
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )}

  <div className="relative">
    
    
    <textarea
      className="w-full bg-black/50 border border-slate-600/50 rounded-xl text-white p-3 pr-32 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 resize-none transition-all duration-200 placeholder-slate-400 text-sm"
      value={prompt}
      onChange={handlePromptChange}
      onKeyPress={handleKeyPress}
      onPaste={handlePaste}
      placeholder={
        isServerHealthy === false
          ? "Server offline..."
          : isWorkflowActive || isStreamingGeneration
          ? "Workflow in progress..."
          : isModifying || isStreamingModification
          ? "Modification in progress..."
          : isDeploying
          ? "Deployment in progress..."
          : uploadMode === 'images'
          ? "Describe your project or changes... (Images mode)"
          : "Describe your project or changes... (Assets mode)"
      }
      rows={2}
      disabled={
        isLoading ||
        projectStatus === "loading" ||
        projectStatus === "fetching" ||
        isStreamingResponse ||
        isStreamingGeneration ||
        isWorkflowActive ||
        isNavigating ||
        isServerHealthy === false ||
        isModifying ||
        isStreamingModification ||
        isDeploying
      }
      maxLength={1000}
    />



    {/* File Upload Inputs */}
    <input
      type="file"
      ref={fileInputRef}
      onChange={handleImageSelect}
      accept="image/jpeg,image/png,image/gif,image/webp,image/svg+xml,image/ico,image/x-icon,image/vnd.microsoft.icon,image/bmp,image/tiff"
      multiple
      className="hidden"
    />
    <input
      type="file"
      ref={assetInputRef}
      onChange={handleAssetSelect}
      accept="image/*,application/pdf,text/plain,application/json,audio/*,video/*,font/*,text/css,application/javascript,application/zip"
      multiple
      className="hidden"
    />

    {/* Upload Button */}
<div className="absolute bottom-2 right-12" data-upload-menu>
  <div className="relative">
    {/* Upload Menu Button */}
    <button
      onClick={toggleUploadMenu}
      disabled={
        isLoading ||
        projectStatus === "loading" ||
        projectStatus === "fetching" ||
        isStreamingResponse ||
        isStreamingGeneration ||
        isWorkflowActive ||
        isNavigating ||
        isServerHealthy === false ||
        isModifying ||
        isStreamingModification ||
        isDeploying
      }
      className="p-1.5 bg-slate-700/50 hover:bg-slate-600/50 disabled:bg-slate-800/50 disabled:cursor-not-allowed rounded-lg transition-colors duration-200 border border-slate-600/50"
      title="Add files"
    >
      <Plus className="w-4 h-4 text-slate-300" />
    </button>

    {/* Dropdown Menu */}
    {showUploadMenu && (
      <div className="absolute bottom-full right-0 mb-2 bg-black/90 backdrop-blur-sm border border-slate-600/50 rounded-lg shadow-xl py-1 min-w-[140px]">
        {/* Clipboard Image Header */}
        {clipboardImage && (
          <div className="px-3 py-2 border-b border-slate-600/50">
            <div className="text-xs text-slate-400 mb-2">📋 Clipboard Image Detected</div>
            <div className="flex items-center gap-2 mb-2">
              <img
                src={URL.createObjectURL(clipboardImage)}
                alt="Clipboard"
                className="w-8 h-8 object-cover rounded border border-slate-600"
              />
              <span className="text-xs text-slate-300 truncate">{clipboardImage.name}</span>
            </div>
            <div className="text-xs text-slate-500">Select category to add:</div>
          </div>
        )}
        
        <button
          onClick={() => {
            console.log('🖼️ Images button clicked, clipboardImage:', clipboardImage);
            if (clipboardImage) {
              // Add clipboard image to images
              console.log('🖼️ Adding clipboard image to selectedImages');
              setSelectedImages(prev => {
                const newImages = [...prev, clipboardImage];
                console.log('🖼️ New selectedImages state:', newImages);
                return newImages;
              });
              // Switch to images mode to show the preview
              selectUploadMode('images');
              setClipboardImage(null); // Clear clipboard image
              setShowUploadMenu(false);
              console.log('🖼️ Clipboard image added to Images category');
            } else {
              // Regular file upload
              console.log('🖼️ Regular file upload for Images');
              selectUploadMode('images');
              fileInputRef.current?.click();
            }
          }}
          className="w-full px-3 py-2 text-left text-sm text-slate-300 hover:bg-slate-700/50 hover:text-white transition-colors flex items-center gap-2"
        >
          🖼️ <span>Images</span>
          {clipboardImage && <span className="text-xs text-blue-400">(Add clipboard)</span>}
        </button>
        <button
          onClick={() => {
            console.log('📁 Assets button clicked, clipboardImage:', clipboardImage);
            if (clipboardImage) {
              // Add clipboard image to assets
              console.log('📁 Adding clipboard image to selectedAssets');
              setSelectedAssets(prev => {
                const newAssets = [...prev, clipboardImage];
                console.log('📁 New selectedAssets state:', newAssets);
                return newAssets;
              });
              // Switch to assets mode to show the preview
              selectUploadMode('assets');
              setClipboardImage(null); // Clear clipboard image
              setShowUploadMenu(false);
              console.log('📁 Clipboard image added to Assets category');
            } else {
              // Regular file upload
              console.log('📁 Regular file upload for Assets');
              selectUploadMode('assets');
              assetInputRef.current?.click();
            }
          }}
          className="w-full px-3 py-2 text-left text-sm text-slate-300 hover:bg-slate-700/50 hover:text-white transition-colors flex items-center gap-2"
        >
          📁 <span>Assets</span>
          {clipboardImage && <span className="text-xs text-blue-400">(Add clipboard)</span>}
        </button>
      </div>
    )}
  </div>
</div>

    {/* SEND BUTTON - THIS WAS MISSING! */}
    <button
      onClick={handleSubmit}
      disabled={
        !prompt.trim() ||
        isLoading ||
        projectStatus === "loading" ||
        projectStatus === "fetching" ||
        isStreamingResponse ||
        isStreamingGeneration ||
        isWorkflowActive ||
        isNavigating ||
        isServerHealthy === false ||
        isModifying ||
        isStreamingModification ||
        isDeploying
      }
      className={`absolute bottom-2 right-2 p-1.5 rounded-lg transition-colors duration-200 ${
        prompt.trim() && 
        !isLoading && 
        projectStatus !== "loading" && 
        projectStatus !== "fetching" && 
        !isStreamingResponse && 
        !isStreamingGeneration && 
        !isWorkflowActive && 
        !isNavigating && 
        isServerHealthy !== false && 
        !isModifying && 
        !isStreamingModification && 
        !isDeploying
          ? 'bg-blue-600 hover:bg-blue-500 text-white'
          : 'bg-slate-700 text-slate-400 cursor-not-allowed'
      }`}
      title="Send message"
    >
      {isLoading || 
       isStreamingResponse || 
       isStreamingGeneration || 
       isWorkflowActive || 
       isModifying || 
       isStreamingModification ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Send className="w-4 h-4" />
      )}
    </button>
  </div>
  
  <div className="flex items-center justify-between mt-2 text-xs text-slate-400">
    <span>
      {isServerHealthy === false
        ? "Server offline - check connection"
        : isWorkflowActive || isStreamingGeneration
        ? "Complete workflow in progress..."
        : isDeploying
        ? "Deployment in progress..."
        : uploadMode === 'images'
        ? "Images mode • Enter to send, Shift+Enter for new line"
        : "Assets mode • Enter to send, Shift+Enter for new line"}
    </span>
    <span>{prompt.length}/1000</span>
  </div>
</div>
</div>

      {/* Preview Section - 75% width */}
      <div className="w-3/4 flex flex-col bg-slate-900/50">
        {/* Preview Header */}
        <div className="bg-black/50 backdrop-blur-sm border-b border-slate-700/50 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Live Preview</h2>
            <div className="flex items-center gap-4">
              {/* Enhanced refresh buttons */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => forceIframeRefresh("key")}
                  className="p-1.5 text-slate-400 hover:text-white transition-colors"
                  title="Refresh with key change"
                  disabled={isIframeLoading}
                >
                  <RefreshCw
                    className={`w-3 h-3 ${
                      isIframeLoading ? "animate-spin" : ""
                    }`}
                  />
                </button>
                <button
                  onClick={() => forceIframeRefresh("all")}
                  className="p-1.5 text-blue-400 hover:text-blue-300 transition-colors"
                  title="Force complete refresh (cache bust)"
                  disabled={isIframeLoading}
                >
                  <RefreshCw
                    className={`w-4 h-4 ${
                      isIframeLoading ? "animate-spin" : ""
                    }`}
                  />
                </button>
              </div>

              {/* Deployment Status in Preview Header */}
              {isDeploying && (
                <div className="flex items-center gap-2 text-xs">
                  <Rocket className="w-3 h-3 text-green-400 animate-pulse" />
                  <span className="text-green-400">Deploying...</span>
                </div>
              )}

              {deploymentUrl && !isDeploying && (
                <div className="flex items-center gap-2 text-xs">
                  <CheckCircle className="w-3 h-3 text-green-400" />
                  <span className="text-green-400">Production Live</span>
                  <a
                    href={deploymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-300 hover:text-green-200 underline"
                  >
                    View Live
                  </a>
                </div>
              )}

              {/* Workflow Status Indicator */}
              {isWorkflowActive && (
                <div className="flex items-center gap-2 text-xs">
                  <div className="flex space-x-1">
                    <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-1 h-1 bg-blue-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-1 h-1 bg-blue-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                  <span className="text-blue-400">
                    {isStreamingGeneration
                      ? `Streaming ${streamingPhase}`
                      : `Workflow ${currentWorkflowStep}`}
                  </span>
                  <span className="text-slate-400">
                    {isStreamingGeneration
                      ? `${streamingProgress.toFixed(0)}%`
                      : `${workflowProgress}%`}
                  </span>
                </div>
              )}

              {/* Code Stream Status */}
              {shouldShowCodeStream && (
                <div className="flex items-center gap-2 text-xs">
                  <Code className="w-3 h-3 text-green-400" />
                  <span className="text-green-400">Code Generation</span>
                  <span className="text-slate-400">
                    {generatedFiles.filter((f) => f.isComplete).length}/
                    {generatedFiles.length} files
                  </span>
                </div>
              )}

              {/* Cache bust indicator */}
              {lastRefreshTime && (
                <div className="text-xs text-slate-500">
                  Last refresh: {new Date(lastRefreshTime).toLocaleTimeString()}
                </div>
              )}

              {(projectId || currentProjectInfo.id) && (
                <span className="text-xs text-slate-400">
                  Project: {projectId || currentProjectInfo.id}
                </span>
              )}
              {previewUrl && (
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  Open in new tab
                </a>
              )}
              <div className="flex items-center gap-2">
                <div
                  className={`w-3 h-3 rounded-full ${
                    isServerHealthy === false
                      ? "bg-red-500"
                      : isWorkflowActive || isStreamingGeneration
                      ? "bg-blue-500 animate-pulse"
                      : isDeploying
                      ? "bg-green-500 animate-pulse"
                      : projectStatus === "ready"
                      ? "bg-green-500"
                      : projectStatus === "loading" ||
                        projectStatus === "fetching"
                      ? "bg-yellow-500"
                      : projectStatus === "error"
                      ? "bg-red-500"
                      : "bg-gray-500"
                  }`}
                ></div>
                <span className="text-xs text-slate-400 capitalize">
                  {isServerHealthy === false
                    ? "offline"
                    : isWorkflowActive
                    ? "workflow"
                    : isStreamingGeneration
                    ? "streaming"
                    : isDeploying
                    ? "deploying"
                    : projectStatus}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Preview Content */}
        <div className="flex-1 p-4">
          <div className="w-full h-full bg-white rounded-lg shadow-2xl overflow-hidden relative">
            {/* Loading overlay for iframe refresh */}
            {isIframeLoading && (
              <div className="absolute inset-0 z-30 bg-white/80 backdrop-blur-sm flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Refreshing preview...</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Cache busting in progress
                  </p>
                </div>
              </div>
            )}

            {/* Deployment overlay */}
            {isDeploying && (
              <div className="absolute inset-0 z-40 bg-black/50 backdrop-blur-sm flex items-center justify-center">
                <div className="bg-white rounded-xl p-8 shadow-2xl text-center max-w-md mx-4">
                  <Rocket className="w-16 h-16 text-green-600 mx-auto mb-4 animate-bounce" />
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    Deploying to Production
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Your app is being deployed to Vercel...
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm text-gray-500">
                      Please wait...
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Preview iframe with enhanced refresh capabilities */}
            {previewUrl && (
              <iframe
                ref={iframeRef}
                key={iframeKey} // Force remount when key changes
                src={cacheBustedPreviewUrl || previewUrl}
                className="w-full h-full absolute inset-0 z-10"
                title="Live Preview"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                onLoad={() => {
                  console.log(
                    "📱 Iframe loaded successfully with cache busting"
                  );
                  setIsIframeLoading(false);
                }}
                onError={(e) => {
                  console.error("❌ Iframe load error:", e);
                  setIsIframeLoading(false);
                  setError(
                    "Failed to load preview. The deployment might not be ready yet."
                  );
                }}
              />
            )}

            {/* 4-Part Workflow Display - ABOVE EVERYTHING IN PREVIEW */}
            {isWorkflowActive && (
              <div className="absolute top-16 right-6 z-30 pointer-events-none">
                <div className="bg-white/95 backdrop-blur-md rounded-xl p-4 border border-gray-200/50 shadow-xl min-w-80">
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg
                        className="w-5 h-5 text-blue-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-gray-800">
                        Application Generation
                      </h3>
                      <p className="text-xs text-gray-600">
                        Building your complete app
                      </p>
                    </div>
                  </div>

                  {/* 4 Workflow Steps */}
                  <div className="space-y-3">
                    {getWorkflowSteps(projectScope).map((step) => {
                      const stepData = workflowSteps.find(
                        (s) => s.step === step.name
                      );
                      const isActive = currentWorkflowStep === step.name;
                      const isComplete = stepData?.isComplete;
                      const hasError = stepData?.error;

                      return (
                        <div
                          key={step.name}
                          className={`flex items-center gap-3 p-3 rounded-lg transition-all duration-300 ${
                            hasError
                              ? "bg-red-50 border border-red-200"
                              : isComplete
                              ? "bg-green-50 border border-green-200"
                              : isActive
                              ? "bg-blue-50 border border-blue-200 animate-pulse"
                              : "bg-gray-50 border border-gray-200"
                          }`}
                        >
                          {/* Step Icon */}
                          <div
                            className={`text-2xl ${
                              isActive ? "animate-bounce" : ""
                            }`}
                          >
                            {step.icon}
                          </div>

                          {/* Step Info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <h4
                                className={`text-sm font-medium ${
                                  hasError
                                    ? "text-red-700"
                                    : isComplete
                                    ? "text-green-700"
                                    : isActive
                                    ? "text-blue-700"
                                    : "text-gray-700"
                                }`}
                              >
                                {step.name}
                              </h4>

                              {/* Progress indicator for active step */}
                              {isActive && (
                                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                                  {workflowProgress}%
                                </span>
                              )}
                            </div>
                            <p
                              className={`text-xs ${
                                hasError
                                  ? "text-red-600"
                                  : isComplete
                                  ? "text-green-600"
                                  : isActive
                                  ? "text-blue-600"
                                  : "text-gray-500"
                              }`}
                            >
                              {hasError
                                ? `Error: ${stepData?.error}`
                                : isComplete
                                ? "Completed successfully"
                                : isActive
                                ? step.description
                                : step.description}
                            </p>
                          </div>

                          {/* Status Icon */}
                          <div className="flex-shrink-0">
                            {hasError ? (
                              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                                <svg
                                  className="w-4 h-4 text-white"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </div>
                            ) : isComplete ? (
                              <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                                <svg
                                  className="w-4 h-4 text-white"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </div>
                            ) : isActive ? (
                              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                                <svg
                                  className="w-4 h-4 text-gray-500"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Overall Progress */}
                  <div className="mt-4 pt-3 border-t border-gray-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-gray-700">
                        Overall Progress
                      </span>
                      <span className="text-xs font-bold text-blue-600">
                        {workflowProgress}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${workflowProgress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Streaming Overlay - Shows on top when active with 95% opacity */}
            {showCodeStream && isStreamingGeneration && (
              <div className="absolute inset-0 z-20 bg-black/5 backdrop-blur-[1px]">
                <div className="w-full h-full bg-white/95 overflow-hidden">
                  <StreamingCodeDisplay
                    content={streamingCodeContent}
                    isStreaming={isStreamingGeneration}
                    files={generatedFiles}
                    currentFile={currentGeneratingFile}
                    progress={streamingProgress}
                  />
                </div>
              </div>
            )}

            {/* Placeholder when no preview and no streaming */}
            {!previewUrl && !isStreamingGeneration && (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50">
                {/* Logo for workflow states */}
                {(isWorkflowActive || isStreamingGeneration) && (
                  <div className="mb-8 z-30">
                    <img
                      src="/main.png"
                      alt="CodePup Logo"
                      className="w-24 h-24 md:w-32 md:h-32 object-contain puppy-float mx-auto"
                      style={{
                        filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.3))",
                      }}
                    />
                  </div>
                )}

                <div className="text-center max-w-md px-4">
                  {!isWorkflowActive &&
                    !isStreamingGeneration &&
                    !isDeploying && (
                      <div className="w-16 h-16 bg-slate-200 rounded-lg mx-auto mb-4 flex items-center justify-center">
                        {isServerHealthy === false ? (
                          <AlertCircle className="w-8 h-8 text-red-400" />
                        ) : projectStatus === "loading" ||
                          projectStatus === "fetching" ? (
                          <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
                        ) : (
                          <Code className="w-8 h-8 text-slate-400" />
                        )}
                      </div>
                    )}

                  <p className="text-slate-600 mb-4 text-sm leading-relaxed break-words">
                    {isServerHealthy === false
                      ? "Server offline"
                      : isWorkflowActive
                      ? `${currentWorkflowStep} (${workflowProgress}%)`
                      : isStreamingGeneration
                      ? `${streamingPhase} (${streamingProgress.toFixed(0)}%)`
                      : isDeploying
                      ? "Deploying to production..."
                      : projectStatus === "fetching"
                      ? "Fetching project..."
                      : projectStatus === "loading"
                      ? existingProject
                        ? "Loading preview..."
                        : "Generating preview..."
                      : projectStatus === "error"
                      ? "Failed to load preview"
                      : currentProject?.status === "building"
                      ? "Building project..."
                      : currentProject?.status === "pending"
                      ? "Build pending..."
                      : fromWorkflow
                      ? "Starting automatically..."
                      : "Preview will appear here"}
                  </p>

                  {/* Additional Status Information */}
                  {isWorkflowActive && (
                    <div className="mt-4 space-y-2">
                      <div className="text-xs text-slate-500 truncate">
                        {currentWorkflowStep}
                      </div>
                      <div className="w-full bg-slate-300 rounded-full h-1">
                        <div
                          className="bg-blue-600 h-1 rounded-full transition-all duration-300"
                          style={{ width: `${workflowProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  {isStreamingGeneration && (
                    <div className="mt-4 space-y-2">
                      <div className="text-xs text-slate-500 truncate">
                        {streamingPhase}
                      </div>
                      {generatedFiles.length > 0 && (
                        <div className="text-xs text-slate-400 truncate">
                          {generatedFiles.filter((f) => f.isComplete).length}/
                          {generatedFiles.length} files
                        </div>
                      )}
                      <div className="w-full bg-slate-300 rounded-full h-1">
                        <div
                          className="bg-green-600 h-1 rounded-full transition-all duration-300"
                          style={{ width: `${streamingProgress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  {isDeploying && (
                    <div className="mt-4 space-y-2">
                      <div className="text-xs text-slate-500">
                        Deploying to Vercel...
                      </div>
                      <div className="w-full bg-slate-300 rounded-full h-1">
                        <div className="bg-green-600 h-1 rounded-full animate-pulse w-3/4"></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;