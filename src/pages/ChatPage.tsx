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
import { WorkflowStateManager } from "../utils/workflowStateManager";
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

  // Tab state for Preview/Code switching
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');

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

  // Auto-switch to Preview tab when generation is complete and preview is available (only once)
  useEffect(() => {
    if (previewUrl && !isStreamingGeneration && activeTab === 'code') {
      setActiveTab('preview');
    }
  }, [previewUrl, isStreamingGeneration]); // Remove activeTab dependency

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
    <div className="w-full bg-app h-screen flex">
      {/* Chat Section - 25% width */}
      <div className="sidebar">
        {/* Header */}
        <div className="header-bar">
          <div className="flex items-center justify-between">
            <div>
              <a href="/" className="text-xl font-semibold text-strong">
                CodePup
              </a>
            </div>
            <div className="flex items-center gap-2">
              {/* Deploy Button */}
              <button
                onClick={handleDeploy}
                disabled={!canDeploy || isDeploying}
                className={`btn p-1.5 ${
                  canDeploy && !isDeploying
                    ? "btn-success"
                    : deploymentUrl
                    ? "btn-soft-success"
                    : "btn-disabled"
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
                className="icon-btn"
                title="Clear conversation"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              {(isStreamingGeneration || isWorkflowActive) && (
                <button
                  onClick={stopWorkflow}
                  className="icon-btn-danger"
                  title="Stop process"
                >
                  <Activity className="w-4 h-4" />
                </button>
              )}
              {isServerHealthy === false && (
                <button
                  onClick={retryConnection}
                  disabled={isRetrying}
                  className="icon-btn-danger"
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
            <div className="mt-3 alert p-2">
              {deploymentUrl && (
                <div className="alert alert-success p-2">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle className="w-3 h-3 text-success-weak" />
                    <span className="text-xs font-medium text-success-weak">
                      Production Deployed
                    </span>
                  </div>
                  <a
                    href={deploymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs link-success break-all"
                  >
                    {deploymentUrl}
                  </a>
                  {lastDeployTime && (
                    <div className="text-xs text-success mt-1">
                      Deployed: {lastDeployTime.toLocaleTimeString()}
                    </div>
                  )}
                </div>
              )}

              {deployError && (
                <div className="alert alert-error p-2">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertCircle className="w-3 h-3 text-danger-weak" />
                    <span className="text-xs font-medium text-danger-weak">
                      Deployment Error
                    </span>
                  </div>
                  <p className="text-xs text-danger-weak break-words">
                    {deployError}
                  </p>
                  <button
                    onClick={() => setDeployError(null)}
                    className="text-xs text-danger-weak hover:text-danger mt-1 underline"
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Server Status */}
        {isServerHealthy === false && (
          <div className="banner-error">
            <div className="flex items-center gap-2 mb-1">
              <AlertCircle className="w-4 h-4 text-danger" />
              <span className="text-xs font-medium text-danger">
                SERVER OFFLINE
              </span>
            </div>
            <p className="text-xs text-danger">
              Cannot connect to backend server
            </p>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto hide-scrollbar p-4 space-y-4 flex flex-col">
          {/* Error Display */}
          {error && (
            <div className="alert alert-error">
              <p className="text-danger text-sm break-words">{error}</p>
              {error.includes("Cannot connect") && (
                <button
                  onClick={retryConnection}
                  disabled={isRetrying}
                  className="mt-2 btn-danger-soft"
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
              <div className="p-4 bg-surface-ghost rounded-full mb-4">
                {isWorkflowActive ? (
                  <img
                    src="/main.png"
                    alt="CodePup Logo"
                    className="w-16 h-16 md:w-8 md:h-8 object-contain"
                  />
                ) : (
                  <Loader2 className="w-8 h-8 text-strong animate-spin" />
                )}
              </div>
              <h3 className="text-lg font-medium text-strong mb-2">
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
              <p className="text-muted max-w-sm text-sm break-words">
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
                <div className="mt-3 text-xs text-muted break-all max-w-full">
                  Project ID: {currentProject.id} • Status:{" "}
                  {currentProject.status}
                </div>
              )}
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="p-4 bg-surface-ghost rounded-full mb-4">
                <Code className="w-8 h-8 text-muted" />
              </div>
              <h3 className="text-lg font-medium text-strong mb-2">
                Ready to Chat
              </h3>
              <p className="text-muted max-w-sm text-sm break-words">
                {currentProject && currentProject.status === "ready"
                  ? "Your project is ready! Start describing changes you'd like to make."
                  : fromWorkflow
                  ? "Complete application generation will start when you submit a prompt..."
                  : "Start describing your project or changes you'd like to make"}
              </p>
              {currentProject && (
                <div className="mt-3 text-xs text-muted break-all max-w-full">
                  Project: {currentProject.name || currentProject.id}
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Live Streaming Display */}
              {isStreamingModification && streamingData && (
                <div className="stream-panel stream-panel-gradient mr-4 mb-4">
                  {/* Header with live indicator */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-6 h-6 bg-primary-ghost rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-primary-weak rounded-full animate-pulse"></div>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-strong">🔴 Live Stream</h3>
                      <p className="text-xs text-body">
                        Real-time modification progress
                      </p>
                    </div>
                    <div className="text-xs text-muted">
                      {new Date(streamingData.timestamp).toLocaleTimeString()}
                    </div>
                  </div>

                  {/* Live Stream Output */}
                  <div className="bg-surface-60 rounded-lg p-3 font-mono text-xs">
                    <div className="text-success-weak mb-2">
                      📡 Latest Event: {streamingData.type}
                    </div>

                    {/* Show raw streaming data */}
                    <div className="text-body whitespace-pre-wrap break-all max-h-32 overflow-y-auto">
                      {JSON.stringify(streamingData, null, 2)}
                    </div>

                    {/* Quick status line */}
                    <div className="mt-2 pt-2 border-t border-strong text-primary-weak">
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
                    className={`${
                      message.type === "user" ? "message-user" : "message-assistant"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {message.workflowStep && (
                        <div className="mt-1 flex-shrink-0">
                          {message.workflowStep === "Design Generation" && (
                            <Palette className="w-3 h-3 text-primary-weak" />
                          )}
                          {message.workflowStep === "Structure Planning" && (
                            <FileText className="w-3 h-3 text-success-weak" />
                          )}
                          {message.workflowStep === "Backend Generation" && (
                            <Database className="w-3 h-3 text-accent-purple" />
                          )}
                          {message.workflowStep === "Frontend Generation" && (
                            <Monitor className="w-3 h-3 text-accent-orange" />
                          )}
                          {message.workflowStep === "Deployment" && (
                            <Rocket className="w-3 h-3 text-success-weak" />
                          )}
                          {message.workflowStep === "Deployment Complete" && (
                            <CheckCircle className="w-3 h-3 text-success-weak" />
                          )}
                          {message.workflowStep === "Deployment Error" && (
                            <AlertCircle className="w-3 h-3 text-danger-weak" />
                          )}
                        </div>
                      )}
                      <div className="text-strong text-sm flex-1 min-w-0 overflow-hidden">
                        <div className="whitespace-pre-wrap break-words word-wrap-break-word overflow-wrap-anywhere">
                          {/* Render message content as markdown with custom styling */}
                          <ReactMarkdown 
                            remarkPlugins={[remarkGfm]}
                            components={{
                              // Links - blue with hover effect
                              a: ({children, ...props}) => (
                                <a 
                                  {...props} 
                                  className="md-link"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  {children}
                                </a>
                              ),
                              // Bold text - white and semibold
                              strong: ({children, ...props}) => (
                                <strong {...props} className="md-strong">
                                  {children}
                                </strong>
                              ),
                              // Headers - white with proper spacing
                              h1: ({children, ...props}) => (
                                <h1 {...props} className="md-h1">
                                  {children}
                                </h1>
                              ),
                              h2: ({children, ...props}) => (
                                <h2 {...props} className="md-h2">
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
                                  <code {...props} className="code-inline">
                                    {children}
                                  </code>
                                ) : (
                                  <code {...props} className="code-block">
                                    {children}
                                  </code>
                                );
                              },
                              // Blockquotes - left border with italic text
                              blockquote: ({children, ...props}) => (
                                <blockquote {...props} className="blockquote">
                                  {children}
                                </blockquote>
                              ),
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                        </div>
                        {message.isStreaming && (
                          <span className="inline-block w-2 h-4 bg-primary ml-1 animate-pulse"></span>
                        )}
                      </div>
                      {message.isStreaming && (
                        <Loader2 className="w-3 h-3 text-muted animate-spin mt-0.5 flex-shrink-0" />
                      )}
                    </div>
                    <span className="text-xs text-muted mt-1 block">
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input Area */}
     
<div className="p-4 bg-surface-weak backdrop-blur-sm border-t border-default">
  {/* File Preview Area - Shows images or assets based on upload mode */}
  {((uploadMode === 'images' && selectedImages.length > 0) || 
    (uploadMode === 'assets' && selectedAssets.length > 0)) && (
    <div className="mb-3 p-2 bg-subtle rounded-lg border border-default">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-body">
          {uploadMode === 'images' 
            ? `${selectedImages.length} image${selectedImages.length > 1 ? "s" : ""} selected`
            : `${selectedAssets.length} asset${selectedAssets.length > 1 ? "s" : ""} selected`
          }
        </span>
        <button
          onClick={() => uploadMode === 'images' ? clearSelectedImages() : clearSelectedAssets()}
          className="text-xs text-danger hover:text-danger-weak"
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
                className="w-12 h-12 object-cover rounded border border-strong"
              />
              <button
                onClick={() => removeImage(index)}
                className="absolute -top-1 -right-1 btn-circle-danger"
              >
                ×
              </button>
            </div>
          ))
        ) : (
          // Asset previews
          selectedAssets.map((asset, index) => (
            <div key={index} className="relative flex-shrink-0">
              <div className="w-12 h-12 bg-tile rounded border border-strong flex items-center justify-center">
                {asset.type.startsWith('image/') ? (
                  <img
                    src={URL.createObjectURL(asset)}
                    alt={asset.name}
                    className="w-full h-full object-cover rounded"
                  />
                ) : (
                  <span className="text-xs text-body font-mono">
                    {asset.name.split('.').pop()?.toUpperCase() || 'FILE'}
                  </span>
                )}
              </div>
              <button
                onClick={() => removeAsset(index)}
                className="absolute -top-1 -right-1 btn-circle-danger"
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
      className="input pr-32"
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
      className="btn-neutral"
      title="Add files"
    >
      <Plus className="w-4 h-4 text-muted" />
    </button>

    {/* Dropdown Menu */}
    {showUploadMenu && (
      <div className="absolute bottom-full right-0 mb-2 dropdown py-1 min-w-[140px]">
        {/* Clipboard Image Header */}
        {clipboardImage && (
          <div className="px-3 py-2 border-b border-strong">
            <div className="text-xs text-muted mb-2">📋 Clipboard Image Detected</div>
            <div className="flex items-center gap-2 mb-2">
              <img
                src={URL.createObjectURL(clipboardImage)}
                alt="Clipboard"
                className="w-8 h-8 object-cover rounded border border-strong"
              />
              <span className="text-xs text-body truncate">{clipboardImage.name}</span>
            </div>
            <div className="text-xs text-muted">Select category to add:</div>
          </div>
        )}
        
        <button
          onClick={() => {
            console.log('🖼️ Images button clicked, clipboardImage:', clipboardImage);
            if (clipboardImage) {
              // Add clipboard image to images (replace existing selection)
              console.log('🖼️ Adding clipboard image to selectedImages');
              setSelectedImages([clipboardImage]); // Only one image allowed
              // Switch to images mode to show the preview
              selectUploadMode('images', true); // Skip clearing to keep the image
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
          className="menu-item"
        >
          🖼️ <span>Images</span>
          {clipboardImage && <span className="text-xs text-primary-weak">(Add clipboard)</span>}
        </button>
        <button
          onClick={() => {
            console.log('📁 Assets button clicked, clipboardImage:', clipboardImage);
            if (clipboardImage) {
              // Add clipboard image to assets (replace existing selection)
              console.log('📁 Adding clipboard image to selectedAssets');
              setSelectedAssets([clipboardImage]); // Only one asset allowed
              // Switch to assets mode to show the preview
              selectUploadMode('assets', true); // Skip clearing to keep the asset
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
          className="menu-item"
        >
          📁 <span>Assets</span>
          {clipboardImage && <span className="text-xs text-primary-weak">(Add clipboard)</span>}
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
          ? 'btn btn-primary'
          : 'btn btn-inert'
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
  
  <div className="flex items-center justify-between mt-2 text-xs text-muted">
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
      <div className="w-3/4 flex flex-col bg-subtle-50">
        {/* Preview Header */}
        <div className="header-bar shadow-sm">
          <div className="flex items-center justify-between">
            {/* Segmented Control Tabs */}
            <div className="flex items-center">
              <div className="flex bg-subtle rounded-lg p-1 border border-default">
                <button
                  onClick={() => setActiveTab('preview')}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                    activeTab === 'preview'
                      ? 'bg-white text-strong shadow-sm border border-default'
                      : 'text-muted hover:text-body'
                  }`}
                >
                  Preview
                </button>
                <button
                  onClick={() => setActiveTab('code')}
                  className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                    activeTab === 'code'
                      ? 'bg-white text-strong shadow-sm border border-default'
                      : 'text-muted hover:text-body'
                  }`}
                >
                  Code
                </button>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Enhanced refresh buttons */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => forceIframeRefresh("key")}
                  className="icon-btn"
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
                  className="icon-btn-primary"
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
                  <Rocket className="w-3 h-3 text-success-weak animate-pulse" />
                  <span className="text-success-weak">Deploying...</span>
                </div>
              )}

              {deploymentUrl && !isDeploying && (
                <div className="flex items-center gap-2 text-xs">
                  <CheckCircle className="w-3 h-3 text-success-weak" />
                  <span className="text-success-weak">Production Live</span>
                  <a
                    href={deploymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-success"
                  >
                    View Live
                  </a>
                </div>
              )}

              {/* Workflow Status Indicator */}
              {isWorkflowActive && (
                <div className="flex items-center gap-2 text-xs">
                  <div className="flex space-x-1">
                    <div className="w-1 h-1 bg-primary-weak rounded-full animate-bounce"></div>
                    <div
                      className="w-1 h-1 bg-primary-weak rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    ></div>
                    <div
                      className="w-1 h-1 bg-primary-weak rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    ></div>
                  </div>
                  <span className="text-primary-weak">
                    {isStreamingGeneration
                      ? `Streaming ${streamingPhase}`
                      : `Workflow ${currentWorkflowStep}`}
                  </span>
                  <span className="text-muted">
                    {isStreamingGeneration
                      ? `${streamingProgress.toFixed(0)}%`
                      : `${workflowProgress}%`}
                  </span>
                </div>
              )}

              {/* Code Stream Status */}
              {shouldShowCodeStream && (
                <div className="flex items-center gap-2 text-xs">
                  <Code className="w-3 h-3 text-success-weak" />
                  <span className="text-success-weak">Code Generation</span>
                  <span className="text-muted">
                    {generatedFiles.filter((f) => f.isComplete).length}/
                    {generatedFiles.length} files
                  </span>
                </div>
              )}

              {/* Cache bust indicator */}
              {lastRefreshTime && (
                <div className="text-xs text-muted">
                  Last refresh: {new Date(lastRefreshTime).toLocaleTimeString()}
                </div>
              )}

              {(projectId || currentProjectInfo.id) && (
                <span className="text-xs text-muted">
                  Project: {projectId || currentProjectInfo.id}
                </span>
              )}
              {previewUrl && (
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs md-link transition-colors flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  Open in new tab
                </a>
              )}
              <div className="flex items-center gap-2">
                <div
                  className={`w-3 h-3 rounded-full ${
                    isServerHealthy === false
                      ? "bg-status-offline"
                      : isWorkflowActive || isStreamingGeneration
                      ? "bg-status-busy"
                      : isDeploying
                      ? "bg-status-deploying"
                      : projectStatus === "ready"
                      ? "bg-status-ready"
                      : projectStatus === "loading" ||
                        projectStatus === "fetching"
                      ? "bg-status-loading"
                      : projectStatus === "error"
                      ? "bg-status-error"
                      : "bg-status-idle"
                  }`}
                ></div>
                <span className="text-xs text-muted capitalize">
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
          <div className="w-full h-full panel-elevated overflow-hidden relative">
            {/* Loading overlay for iframe refresh */}
            {isIframeLoading && (
              <div className="absolute inset-0 z-30 overlay-surface-80 flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-2" />
                  <p className="text-sm text-muted">Refreshing preview...</p>
                  <p className="text-xs text-muted mt-1">
                    Cache busting in progress
                  </p>
                </div>
              </div>
            )}

            {/* Deployment overlay */}
            {isDeploying && (
              <div className="absolute inset-0 z-40 overlay-surface-50 flex items-center justify-center">
                <div className="bg-surface rounded-xl p-8 shadow-2xl text-center max-w-md mx-4">
                  <Rocket className="w-16 h-16 text-success mx-auto mb-4 animate-bounce" />
                  <h3 className="text-lg font-semibold text-strong mb-2">
                    Deploying to Production
                  </h3>
                  <p className="text-muted mb-4">
                    Your app is being deployed to Vercel...
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm text-muted">
                      Please wait...
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Tab Content */}
            {activeTab === 'preview' ? (
              /* Preview Tab Content */
              <>
                {/* Preview iframe with enhanced refresh capabilities */}
                {previewUrl ? (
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
                ) : (
                  /* Preview not available message */
                  <div className="w-full h-full flex flex-col items-center justify-center bg-placeholder">
                    <div className="text-center max-w-md px-4">
                      <div className="w-16 h-16 bg-neutral-tile rounded-lg mx-auto mb-4 flex items-center justify-center">
                        <Monitor className="w-8 h-8 text-muted" />
                      </div>
                      <h3 className="text-lg font-semibold text-strong mb-2">
                        Preview Not Available Yet
                      </h3>
                      <p className="text-muted mb-4 text-sm leading-relaxed">
                        Preview will be shown after generation. Please wait 5-7 mins. We'll email you when generation is completed.
                      </p>
                    </div>
                  </div>
                )}
              </>
            ) : (
              /* Code Tab Content */
              <>
                {isStreamingGeneration ? (
                  /* Streaming Code Display */
                  <div className="w-full h-full overflow-hidden">
                    <StreamingCodeDisplay
                      content={streamingCodeContent}
                      isStreaming={isStreamingGeneration}
                      files={generatedFiles}
                      currentFile={currentGeneratingFile}
                      progress={streamingProgress}
                    />
                  </div>
                ) : (
                  /* Code not streaming message */
                  <div className="w-full h-full flex flex-col items-center justify-center bg-placeholder">
                    <div className="text-center max-w-md px-4">
                      <div className="w-16 h-16 bg-neutral-tile rounded-lg mx-auto mb-4 flex items-center justify-center">
                        <Code className="w-8 h-8 text-muted" />
                      </div>
                      <h3 className="text-lg font-semibold text-strong mb-2">
                        Code Generation
                      </h3>
                      <p className="text-muted mb-4 text-sm leading-relaxed">
                        {previewUrl 
                          ? "The code generation is completed. See preview in preview tab."
                          : "The generated code will be shown here"
                        }
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* 4-Part Workflow Display - ABOVE EVERYTHING IN PREVIEW */}
            {isWorkflowActive && (
              <div className="absolute top-16 right-6 z-30 pointer-events-none">
                <div className="bg-surface-overlay backdrop-blur-md rounded-xl p-4 border border-default-weak shadow-xl min-w-80">
                  {/* Header */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 bg-primary-subtle rounded-lg flex items-center justify-center">
                      <svg
                        className="w-5 h-5 text-primary"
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
                      <h3 className="text-sm font-bold text-strong">
                        Application Generation
                      </h3>
                      <p className="text-xs text-muted">
                        Building your complete app
                      </p>
                    </div>
                  </div>

                  {/* 4 Workflow Steps */}
                  <div className="space-y-3">
                    {getWorkflowSteps(projectScope)?.map((step) => {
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
                              ? "bg-step-error"
                              : isComplete
                              ? "bg-step-success"
                              : isActive
                              ? "bg-step-active animate-pulse"
                              : "bg-step-default"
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
                                    ? "text-danger"
                                    : isComplete
                                    ? "text-success"
                                    : isActive
                                    ? "text-primary"
                                    : "text-body"
                                }`}
                              >
                                {step.name}
                              </h4>

                              {/* Progress indicator for active step */}
                              {isActive && (
                                <span className="text-xs bg-primary-subtle text-primary px-2 py-0.5 rounded-full font-medium">
                                  {workflowProgress}%
                                </span>
                              )}
                            </div>
                            <p
                              className={`text-xs ${
                                hasError
                                  ? "text-danger"
                                  : isComplete
                                  ? "text-success"
                                  : isActive
                                  ? "text-primary"
                                  : "text-muted"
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
                              <div className="w-6 h-6 bg-status-error rounded-full flex items-center justify-center">
                                <svg
                                  className="w-4 h-4 text-on-solid"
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
                              <div className="w-6 h-6 bg-status-ready rounded-full flex items-center justify-center">
                                <svg
                                  className="w-4 h-4 text-on-solid"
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
                              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <div className="w-6 h-6 bg-neutral-300 rounded-full flex items-center justify-center">
                                <svg
                                  className="w-4 h-4 text-muted"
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