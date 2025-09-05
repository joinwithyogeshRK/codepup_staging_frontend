// components/ChatPage.tsx - COMBINED WITH ALL FUNCTIONALITIES
// Dialog
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "../components/ui/dialog";
import PdfPreview from "../components/pdfpreview"
import UnifiedFileUploadSection from "../components/UnifiedFileUpload";
import type { UnifiedFileUploadRef } from "../components/UnifiedFileUpload";
import React, {
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import { MyContext } from "../context/FrontendStructureContext";
import ReactMarkdown from "react-markdown"; 
import remarkGfm from "remark-gfm"; 
import {
  Send,
  Code,
  Loader2,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  FileText,
  Database,
  Palette,
  Monitor,
  Rocket, // Added for deploy button
  CheckCircle, // Added for success states
  Plus,
  Image,
  File
} from "lucide-react";
import { StreamingCodeDisplay, FileCompletionTracker } from "./streaming";
import { useAuth, UserButton } from "@clerk/clerk-react";
import { useChatPageState, useChatPageLogic } from "../hooks/chatpage_hooks";
import { v4 as uuidv4 } from "uuid";
import CopyLinkButton from "../components/CopyToClip";
import type { ContextValue } from "../types/index";
import { WorkflowStateManager } from "../utils/workflowStateManager";
import GitHubModel from "../components/GithubModel";
import Credit from "../components/Credit";
import RewardModal from "../components/RewardModal";
// Close upload menu when clicking outside

const ChatPage: React.FC = () => {
  const context = useContext(MyContext);
  const { value } = context as ContextValue;

  // Use custom hooks for state and logic
  const state = useChatPageState();
  const { hasUserStopped } = state;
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
  const docsInputRef = useRef<UnifiedFileUploadRef>(null);
  // Countdown timer state
  const [countdownTime, setCountdownTime] = useState(10 * 60); // 10 minutes in seconds

  // Hover state for clipboard menu synchronization
  const [hoveredOption, setHoveredOption] = useState<'images' | 'assets' | null>(null);

  // Insufficient credits modal state
  const [insufficientOpen, setInsufficientOpen] = useState(false);
  const [insufficientMessage, setInsufficientMessage] = useState<React.ReactNode | null>(null);
  const lastGenInsufficientIdRef = useRef<string | null>(null);

  // Resizable split state (left chat %)
  const [leftWidthPct, setLeftWidthPct] = useState<number>(25);
  const isResizingRef = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isResizing, setIsResizing] = useState(false);

  // Constraints
  const MIN_LEFT_WIDTH = 20;
  const MAX_LEFT_WIDTH = 40;

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    isResizingRef.current = true;
    setIsResizing(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none"; // Prevent text selection during drag
  }, []);

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      if (!isResizingRef.current) return;
      
      const container = containerRef.current;
      if (!container) return;
      
      // Get the container's bounding rectangle
      const rect = container.getBoundingClientRect();
      
      // Calculate mouse position relative to container
      const x = e.clientX - rect.left;
      
      // Calculate percentage based on container width
      const rawPct = (x / rect.width) * 100;
      
      // Apply min/max constraints
      const clampedPct = Math.max(MIN_LEFT_WIDTH, Math.min(MAX_LEFT_WIDTH, rawPct));
      
      // Only update if the value actually changed (reduces unnecessary re-renders)
      setLeftWidthPct(prev => {
        const rounded = Math.round(clampedPct * 100) / 100; // Round to 2 decimal places
        return Math.abs(prev - rounded) > 0.1 ? rounded : prev;
      });
    };
  
    const handleUp = () => {
      if (!isResizingRef.current) return;
      
      isResizingRef.current = false;
      setIsResizing(false);
      document.body.style.cursor = "";
      document.body.style.userSelect = ""; // Restore text selection
    };
  
    // Add event listeners to document for better capture
    document.addEventListener("mousemove", handleMove, { passive: false });
    document.addEventListener("mouseup", handleUp, { passive: false });
    
    // Also listen for mouse leave to handle edge cases
    document.addEventListener("mouseleave", handleUp);
  
    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseup", handleUp);
      document.removeEventListener("mouseleave", handleUp);
      // Cleanup styles in case component unmounts during resize
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, []);

  const {
    // State
    messages,
    prompt,
    isLoading,
    previewUrl,
    error,
    credits,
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
    selectedImages,
    setSelectedImages,
    fileInputRef,
    // NEW: Add asset state
    selectedAssets,
    setSelectedAssets,
    assetInputRef,
    uploadMode,
    clipboardImage,
    setClipboardImage,
    setPreviewUrl,
    setMessages,
    setError,
    showUploadMenu,
    setShowUploadMenu,
    clipboardSelectedOption,
    setClipboardSelectedOption,
    showDocsInput,
  setShowDocsInput,
  } = state;

  // Auto-switch to Preview tab when generation is complete and preview is available
  useEffect(() => {
    console.log("🔄 Auto-switch effect triggered:", {
      previewUrl,
      isStreamingGeneration,
      activeTab,
      shouldSwitch: previewUrl && !isStreamingGeneration && activeTab === 'code'
    });
    
    // Auto-switch to preview when:
    // 1. Preview URL is available
    // 2. Generation is not streaming
    // 3. User is currently on code tab
    if (previewUrl && !isStreamingGeneration && activeTab === 'code') {
      console.log("✅ Auto-switching to preview tab");
      setActiveTab('preview');
    }
    
  }, [previewUrl, isStreamingGeneration]);
  const { getToken } = useAuth();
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
handleClipboardKeyDown,
} = logic;
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showUploadMenu) {
        const target = event.target as Element;
        const uploadButton = target.closest("[data-upload-menu]");
        if (!uploadButton) {
          setShowUploadMenu(false);
          // Clear clipboard image when menu is closed
          if (clipboardImage) {
            setClipboardImage(null);
          }
          // Reset selection when menu closes
          setClipboardSelectedOption('images');
          setHoveredOption(null);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showUploadMenu, setShowUploadMenu, clipboardImage, setClipboardImage, setClipboardSelectedOption, setHoveredOption]);

  // Watch streaming events for insufficient credits (modification path)
  useEffect(() => {
    if (streamingData?.type === "error") {
      const details = (streamingData as any)?.details as string | undefined;
      if (typeof details === "string" && details.toLowerCase().includes("insufficient credits")) {
        // Try to extract have/need numbers
        const needMatch = details.match(/need\s+(\d+)/i);
        const haveMatch = details.match(/have\s+(\d+)/i);
        const need = needMatch ? Number(needMatch[1]) : undefined;
        const have = haveMatch ? Number(haveMatch[1]) : undefined;

        const msg = (
          <>
            ⚠️ <span className="font-semibold text-red-600">Insufficient credits</span><br />
            {typeof have === 'number' && typeof need === 'number' ? (
              <>
                You have {" "}
                <span className="font-bold text-slate-900">{have}</span> tokens, need {" "}
                <span className="font-bold text-slate-900">{need}</span> tokens.
              </>
            ) : (
              <>You do not have enough tokens to perform this action.</>
            )}
            <div className="mt-3 text-sm text-slate-700 leading-relaxed">
              Oops! you are out of balance! You can come back tomorrow to avail your daily credits or reach out to us at {" "}
              <span className="font-medium text-blue-600 hover:underline">ask@codepup.ai</span>.
            </div>
          </>
        );
        setInsufficientMessage(msg);
        setInsufficientOpen(true);
      }
    }
  }, [streamingData]);

  // Watch assistant messages for generation failure phrasing (no explicit error event)
  useEffect(() => {
    if (!messages || messages.length === 0) return;
    const last = messages[messages.length - 1];
    if (last?.type !== "assistant") return;
    if (lastGenInsufficientIdRef.current === last.id) return;

    const content = String(last.content || "");
    if (
      content.includes("Frontend Generation") &&
      content.toLowerCase().includes("insufficient credits")
    ) {
      // Parse have/need
      const needMatch = content.match(/need\s+(\d+)/i);
      const haveMatch = content.match(/have\s+(\d+)/i);
      const need = needMatch ? Number(needMatch[1]) : undefined;
      const have = haveMatch ? Number(haveMatch[1]) : undefined;

      const msg = (
        <>
          ⚠️ <span className="font-semibold text-red-600">Insufficient credits</span><br />
          {typeof have === 'number' && typeof need === 'number' ? (
            <>
              You have {" "}
              <span className="font-bold text-slate-900">{have}</span> tokens, need {" "}
              <span className="font-bold text-slate-900">{need}</span> tokens.
            </>
          ) : (
            <>You do not have enough tokens to perform this action.</>
          )}
          <div className="mt-3 text-sm text-slate-700 leading-relaxed">
            Oops! you are out of balance! You can come back tomorrow to avail your daily credits or reach out to us at {" "}
            <span className="font-medium text-blue-600 hover:underline">ask@codepup.ai</span>.
          </div>
        </>
      );
      setInsufficientMessage(msg);
      setInsufficientOpen(true);
      lastGenInsufficientIdRef.current = last.id;
    }
  }, [messages]);

  // Add keyboard listener when clipboard menu is open
  useEffect(() => {
    if (showUploadMenu && clipboardImage) {
      const handleGlobalKeyDown = (e: KeyboardEvent) => {
        if (['ArrowUp', 'ArrowDown', 'Enter', 'Escape'].includes(e.key)) {
          // Reset hover state when using keyboard navigation
          if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
            setHoveredOption(null);
          }
          handleClipboardKeyDown(e as any);
          
          // Reset hover state when menu closes (Enter or Escape)
          if (['Enter', 'Escape'].includes(e.key)) {
            setHoveredOption(null);
          }
        }
      };

      document.addEventListener('keydown', handleGlobalKeyDown);
      return () => document.removeEventListener('keydown', handleGlobalKeyDown);
    }
  }, [showUploadMenu, clipboardImage, handleClipboardKeyDown, setHoveredOption]);

  // Reset hover state when menu opens/closes
  useEffect(() => {
    if (!showUploadMenu) {
      setHoveredOption(null);
    }
  }, [showUploadMenu, setHoveredOption]);

  // Debug effect for selectedAssets
  useEffect(() => {
    console.log("📁 selectedAssets state changed:", selectedAssets);
  }, [selectedAssets]);

  // Debug effect for previewUrl changes
  useEffect(() => {
    console.log('🔗 previewUrl changed:', previewUrl);
  }, [previewUrl]);

  // Debug effect for streaming generation state
  useEffect(() => {
    console.log('🔄 isStreamingGeneration changed:', isStreamingGeneration);
  }, [isStreamingGeneration]);

  // Ensure iframe refreshes when previewUrl changes (new preview or deploy)
  useEffect(() => {
    if (previewUrl) {
      // Bump cache-busting so iframe reloads even if browser caches aggressively
      setLastRefreshTime(Date.now());
    }
  }, [previewUrl]);

  // Ensure iframe refreshes after a modification completes even if the URL stays identical
  useEffect(() => {
    if (!isStreamingModification && streamingData?.type === "complete") {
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
        content: `Starting deployment for project.`,
        timestamp: new Date(),
        workflowStep: "Deployment",
      };
      setMessages((prev: any) => [...prev, deployMessage]);
      
      const token = await getToken();
      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/api/design/build-and-deploy`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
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
       
       // Hide success message after 1 second
       setTimeout(() => {
         setDeploymentUrl(null);
       }, 1000);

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

  // Format countdown time as MM:SS
  const formatCountdown = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Auto-scroll effect
  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  // Countdown timer effect
  // Add this useEffect in your ChatPage component
useEffect(() => {
  if (uploadMode === 'docs' && selectedImages.length > 0 && showDocsInput) {
    // Hide docs input after successful file selection
    setTimeout(() => setShowDocsInput(false), 500);
  }
}, [selectedImages.length, uploadMode, showDocsInput, setShowDocsInput]);
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (!previewUrl) {
      // Start timer when no preview URL
      setCountdownTime(10 * 60); // Reset to 10 minutes
      
      interval = setInterval(() => {
        setCountdownTime((prev) => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [previewUrl]);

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

// Keyboard shortcuts for quick resize
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    // Ctrl/Cmd + [ for narrower chat
    if ((e.ctrlKey || e.metaKey) && e.key === '[') {
      e.preventDefault();
      setLeftWidthPct(prev => Math.max(MIN_LEFT_WIDTH, prev - 5));
    }
    // Ctrl/Cmd + ] for wider chat
    if ((e.ctrlKey || e.metaKey) && e.key === ']') {
      e.preventDefault();
      setLeftWidthPct(prev => Math.min(MAX_LEFT_WIDTH, prev + 5));
    }
    // Ctrl/Cmd + \ to reset to default
    if ((e.ctrlKey || e.metaKey) && e.key === '\\') {
      e.preventDefault();
      setLeftWidthPct(25);
    }
  };

  document.addEventListener('keydown', handleKeyDown);
  return () => document.removeEventListener('keydown', handleKeyDown);
}, []);

return (
  <>
    <div ref={containerRef} className="w-full bg-app chat-layout flex h-screen" style={{width: "100%"}}>
        {/* Chat Section - resizable */}
        <div className="sidebar transition-[width] duration-150 ease-out flex flex-col" style={{ width: `${leftWidthPct}%` }}>
          <div className="header-bar">
            <div className="flex items-center justify-between w-full">
              <div>
                <a
                  href="/"
                  className="text-xl font-semibold text-strong flex items-center gap-2"
                >
                  <img
                    src="/favicon.ico"
                    alt="CodePup Logo"
                    className="w-8 h-8 object-contain"
                  />
                  CodePup
                </a>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={clearConversation}
                    className="icon-btn"
                    title="Clear conversation"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>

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
          {deployError && (
            <div className="mt-3 alert p-2">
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
            </div>
          )}
        </div>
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
      <div className="flex-1 overflow-y-auto p-4 space-y-2 flex flex-col chat-messages-container">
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
            {messages
              .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
              .map((message, index) => {
                // Check if this is an assistant message and if we should show the logo
                const shouldShowLogo = message.type === "assistant" && (
                  index === 0 || 
                  messages[index - 1]?.type !== "assistant"
                );
                
                return (
                  <div
                    key={message.id}
                    className={`${
                      message.type === "user"
                        ? "message-user ml-auto"
                        : "message-assistant"
                    }`}
                  >
                    {/* Show Codepup logo and name only for first assistant message in a sequence */}
                    {shouldShowLogo && (
                      <div className="flex items-center gap-3 mb-2">
                        <img 
                          src="/favicon.ico" 
                          alt="Codepup" 
                          className="w-4 h-4 rounded-sm block"
                        />
                        <span className="text-strong text-sm font-medium leading-none -mb-0.5">Codepup</span>
                      </div>
                    )}
                    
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
                              a: ({ children, ...props }) => (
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
                              strong: ({ children, ...props }) => (
                                <strong {...props} className="md-strong">
                                  {children}
                                </strong>
                              ),
                              // Headers - white with proper spacing
                              h1: ({ children, ...props }) => (
                                <h1 {...props} className="md-h1">
                                  {children}
                                </h1>
                              ),
                              h2: ({ children, ...props }) => (
                                <h2 {...props} className="md-h2">
                                  {children}
                                </h2>
                              ),
                              // Lists - bullet and numbered with spacing
                              ul: ({ children, ...props }) => (
                                <ul
                                  {...props}
                                  className="list-disc list-inside mb-2 space-y-1"
                                >
                                  {children}
                                </ul>
                              ),
                              ol: ({ children, ...props }) => (
                                <ol
                                  {...props}
                                  className="list-decimal list-inside mb-2 space-y-1"
                                >
                                  {children}
                                </ol>
                              ),
                              // Code - inline and block with dark background
                              code: ({ children, className, ...props }) => {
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
                              blockquote: ({ children, ...props }) => (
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
                    {/* Timestamp of the messages of the user and the assistant */}
                    {/* <span className="text-xs text-muted mt-1 block">
                      {message.timestamp.toLocaleTimeString()}
                    </span> */}
                  </div>
                );
              })}
          </>
        )}
      </div>
      {/* Input Area */}
      <div className="chat-input-area">
        {((uploadMode === "images" && selectedImages.length > 0) ||
          (uploadMode === "docs" && selectedImages.length > 0) ||
          (uploadMode === "assets" && selectedAssets.length > 0)) && (
          <div className="mb-3 p-2 bg-subtle rounded-lg border border-default">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-body">
                {uploadMode === "images"
                  ? `${selectedImages.length} image${selectedImages.length > 1 ? "s" : ""} selected`
                  : uploadMode === "docs"
                  ? `${selectedImages.length} document${selectedImages.length > 1 ? "s" : ""} selected`
                  : `${selectedAssets.length} asset${selectedAssets.length > 1 ? "s" : ""} selected`}
              </span>
              <button
                onClick={() =>
                  uploadMode === "images"
                    ? clearSelectedImages()
                    : clearSelectedAssets()
                }
                className="text-xs text-danger hover:text-danger-weak"
              >
                Clear all
              </button>
            </div>
            <div className="flex gap-2 overflow-visible">
              {(uploadMode === "images" || uploadMode === "docs")
                ? // Image and Docs previews (both use selectedImages)
                  selectedImages.map((image, index) => (
                    <div key={index} className="relative flex-shrink-0 overflow-visible">
                      {uploadMode === "docs" ? (
                        // Use PdfPreview component for docs mode
                        <PdfPreview 
                          file={image} 
                          onRemove={() => removeImage(index)}
                          size="medium"
                        />
                      ) : (
                        // Show image preview for images mode
                        <img
                          src={URL.createObjectURL(image)}
                          alt={`Preview ${index + 1}`}
                          className="w-12 h-12 object-cover rounded border border-strong"
                        />
                      )}
                      {uploadMode !== "docs" && (
                        <button
                          onClick={() => removeImage(index)}
                          className="absolute -top-1 -right-1 btn-circle-danger z-10"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))
                : // Asset previews
                  selectedAssets.map((asset, index) => (
                    <div key={index} className="relative flex-shrink-0 overflow-visible">
                      <div className="w-12 h-12 bg-tile rounded border border-strong flex items-center justify-center">
                        {asset.type.startsWith("image/") ? (
                          <img
                            src={URL.createObjectURL(asset)}
                            alt={asset.name}
                            className="w-full h-full object-cover rounded"
                          />
                        ) : (
                          <span className="text-xs text-body font-mono">
                            {asset.name.split(".").pop()?.toUpperCase() ||
                              "FILE"}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => removeAsset(index)}
                        className="absolute -top-1 -right-1 btn-circle-danger z-10"
                      >
                        ×
                      </button>
                    </div>
                  ))}
            </div>
          </div>
        )}

        {(uploadMode === "docs" || showDocsInput) && (
          <div className={`${showDocsInput ? 'block' : 'hidden'} mb-3`}>
            <UnifiedFileUploadSection
              ref={docsInputRef}
              selectedFiles={selectedImages}
              setSelectedFiles={(files) => {
                setSelectedImages(files);
                // Automatically hide the input after file selection
                if (files.length > 0) {
                  setTimeout(() => setShowDocsInput(false), 200);
                }
              }}
              isConfigValid={true}
              showToast={(message, type) => {
                if (type === "error") {
                  setError(message);
                }
              }}
              uploadMode="docs"
            />
          </div>
        )}

        {/* File Upload Inputs - Only for images and assets (docs handled by UnifiedFileUploadSection) */}
        {uploadMode !== "docs" && (
          <>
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
          </>
        )}

        {/* Refactored Chat Input Bar - Lovable Style */}
        <div className="chat-input-container">
          {/* Part 1: Input Field (Full Width) */}
          <div className="chat-input-field-section">
            <textarea
              className="chat-textarea"
              value={prompt}
              onChange={handlePromptChange}
              onKeyPress={handleKeyPress}
              onPaste={handlePaste}
              onInput={(e) => {
                // Auto-resize textarea
                const textarea = e.target as HTMLTextAreaElement;
                textarea.style.height = 'auto';
                
                // Calculate max height (12rem = 192px)
                const maxHeight = 12 * 16;
                
                // Set height based on content, but don't exceed max
                const newHeight = Math.min(textarea.scrollHeight, maxHeight);
                textarea.style.height = newHeight + 'px';
              }}
              placeholder={
                isServerHealthy === false
                  ? "Server offline..."
                  : isWorkflowActive || isStreamingGeneration
                  ? "Workflow in progress..."
                  : isModifying || isStreamingModification
                  ? "Modification in progress..."
                  : isDeploying
                  ? "Deployment in progress..."
                  : "Ask Codepup..."
              }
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
          </div>

          {/* Part 2: Action Buttons (Separate Line) */}
          <div className="chat-input-buttons-section">
            {/* Left: Upload Button */}
            <div className="chat-buttons" data-upload-menu>
              <div className="relative">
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
                  className="chat-button"
                  title="Add files"
                >
                  <Plus className="w-4 h-4" />
                </button>

                {/* Dropdown Menu */}
                {showUploadMenu && (
                  <div className="absolute bottom-full left-0 mb-2 dropdown py-1 min-w-[140px] animate-in fade-in-0 zoom-in-95 duration-200 origin-bottom-left">
                    {/* Clipboard Image Header */}
                    {clipboardImage && (
                      <div className="px-3 py-2 border-b animate-in fade-in-0 slide-in-from-top-2 duration-200">
                        <div className="text-xs text-muted mb-2">📋 Clipboard Image Detected</div>
                        <div className="flex items-center gap-2 mb-2">
                          {clipboardImage.type === 'application/pdf' || clipboardImage.name.toLowerCase().endsWith('.pdf') ? (
                            // Show PDF icon for PDF files
                            <div className="w-8 h-8 bg-red-100 rounded border border-strong flex items-center justify-center">
                              <FileText className="w-4 h-4 text-red-600" />
                            </div>
                          ) : (
                            // Show image preview for images
                            <img
                              src={URL.createObjectURL(clipboardImage)}
                              alt="Clipboard"
                              className="w-8 h-8 object-cover rounded border border-strong"
                            />
                          )}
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
                          setClipboardSelectedOption('images');
                          console.log('🖼️ Clipboard image added to Images category');
                        } else {
                          // Regular file upload
                          console.log('🖼️ Regular file upload for Images');
                          selectUploadMode('images');
                          fileInputRef.current?.click();
                        }
                      }}
                      onMouseEnter={() => {
                        if (clipboardImage) {
                          setHoveredOption('images');
                          setClipboardSelectedOption('images');
                        }
                      }}
                      onMouseLeave={() => {
                        setHoveredOption(null);
                      }}
                      className={`menu-item transition-all duration-150 ${
                        clipboardImage && (clipboardSelectedOption === 'images' || hoveredOption === 'images')
                          ? 'bg-primary-subtle border-primary text-primary'
                          : hoveredOption === 'images'
                          ? 'bg-slate-50 text-slate-900'
                          : 'hover:bg-slate-50 hover:text-slate-900'
                      }`}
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
                          setClipboardSelectedOption('assets');
                          console.log('📁 Clipboard image added to Assets category');
                        } else {
                          // Regular file upload
                          console.log('📁 Regular file upload for Assets');
                          selectUploadMode('assets');
                          assetInputRef.current?.click();
                        }
                      }}
                      onMouseEnter={() => {
                        if (clipboardImage) {
                          setHoveredOption('assets');
                          setClipboardSelectedOption('assets');
                        }
                      }}
                      onMouseLeave={() => {
                        setHoveredOption(null);
                      }}
                      className={`menu-item transition-all duration-150 ${
                        clipboardImage && (clipboardSelectedOption === 'assets' || hoveredOption === 'assets')
                          ? 'bg-primary-subtle border-primary text-primary'
                          : hoveredOption === 'assets'
                          ? 'bg-slate-50 text-slate-900'
                          : 'hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      📁 <span>Assets</span>
                      {clipboardImage && <span className="text-xs text-primary-weak">(Add clipboard)</span>}
                    </button>

                    <button
                      onClick={() => {
                        console.log('📄 Docs button clicked, clipboardImage:', clipboardImage);
                        if (clipboardImage) {
                          setSelectedImages([clipboardImage]);
                          selectUploadMode('docs', true);
                          setClipboardImage(null);
                          setShowUploadMenu(false);
                          setClipboardSelectedOption('images');
                          console.log('📄 Clipboard image added to Docs category');
                        } else {
                          selectUploadMode('docs');
                          setShowUploadMenu(false);
                          // Show the docs input section
                          setShowDocsInput(true);
                          // Auto-trigger the file selection after a brief delay
                          setTimeout(() => {
                            docsInputRef.current?.click();
                          }, 100);
                        }
                      }}
                      onMouseEnter={() => {
                        if (clipboardImage) {
                          setHoveredOption('assets');
                          setClipboardSelectedOption('assets');
                        }
                      }}
                      onMouseLeave={() => {
                        setHoveredOption(null);
                      }}
                      className={`menu-item transition-all duration-150 hover:bg-slate-50 hover:text-slate-900`}
                    >
                      📄 <span>Docs</span>
                      {clipboardImage && <span className="text-xs text-primary-weak">(Add clipboard)</span>}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Send/Stop Button */}
            <div className="chat-buttons">
              <button
                onClick={() => {
                  // Only handleSubmit if idle + ready
                  if (
                    prompt.trim() &&
                    !isLoading &&
                    !isWorkflowActive &&
                    !isModifying &&
                    !isStreamingResponse &&
                    !isStreamingGeneration &&
                    !isStreamingModification
                  ) {
                    handleSubmit();
                  }
                  // Only stopWorkflow if streaming
                  else if (
                    isStreamingResponse ||
                    isStreamingGeneration ||
                    isStreamingModification
                  ) {
                    stopWorkflow();
                  }
                  // Else: Do nothing (button is disabled)
                }}
                disabled={
                  // Disable if:
                  // - No prompt when idle
                  // - Running but NOT streaming (user can't click)
                  // - Stopping (after user clicked, but process not yet stopped)
                  !(
                    prompt.trim() &&
                    !isLoading &&
                    !isWorkflowActive &&
                    !isModifying &&
                    !isStreamingResponse &&
                    !isStreamingGeneration &&
                    !isStreamingModification
                  ) &&
                  !(
                    isStreamingResponse ||
                    isStreamingGeneration ||
                    isStreamingModification
                  ) &&
                  hasUserStopped
                }
                className={`chat-button ${
                  isStreamingResponse || isStreamingGeneration || isStreamingModification
                    ? "chat-button-stop"
                    : prompt.trim() && !isLoading && !isWorkflowActive && !isModifying
                    ? "chat-button-primary"
                    : ""
                }`}
                title={
                  isStreamingResponse || isStreamingGeneration || isStreamingModification
                    ? "Stop process"
                    : "Send message"
                }
              >
                {/* Spinner visible ONLY if process is running but NOT streaming */}
                {(isLoading || isWorkflowActive || isModifying) &&
                !(
                  isStreamingResponse ||
                  isStreamingGeneration ||
                  isStreamingModification
                ) ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isStreamingResponse || isStreamingGeneration || isStreamingModification ? (
                  <span className="w-3 h-3 bg-white rounded-sm" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Part 3: Status and Instructions (Bottom Section) */}
          <div className="chat-input-bottom-section">
            <span>
              {isServerHealthy === false
                ? "Server offline - check connection"
                : isWorkflowActive || isStreamingGeneration
                ? "Complete workflow in progress..."
                : isDeploying
                ? "Deployment in progress..."
                : uploadMode === "images"
                ? "Images mode • Enter to send, Shift+Enter for new line"
                : uploadMode === "assets"
                ? "Assets mode • Enter to send, Shift+Enter for new line"
                : "Docs mode • Enter to send, Shift+Enter for new line"}
            </span>
            <span>{prompt.length}/1000</span>
          </div>
        </div>
      </div>
    </div>
      {/* Vertical divider for resizing */}
      <div
        onMouseDown={handleResizeStart}
        title="Drag to resize"
        className={`relative z-40 flex-shrink-0 cursor-col-resize hover:bg-blue-200 transition-colors`}
        style={{ width: 6, cursor: "col-resize" }}
      >
        <div className="h-full w-[2px] bg-slate-300 mx-auto" />
      </div>

    {/* Preview Section - resizable */}
    <div className="flex flex-col bg-subtle-50 h-screen transition-[width] duration-150 ease-out" style={{ width: `${100 - leftWidthPct}%` }}>
      {/* Preview Header */}
      <div className="header-bar shadow-sm">
        <div className="flex justify-between w-full">
          {/* Segmented Control Tabs */}
          <div className="flex items-center">
            <div className="flex bg-subtle rounded-lg p-1 border border-default">
              <button
                onClick={() => {
                  console.log("🖱️ Preview tab clicked, current activeTab:", activeTab);
                  setActiveTab('preview');
                }}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                  activeTab === "preview"
                    ? "bg-white text-strong shadow-sm border border-default"
                    : "text-muted hover:text-body"
                }`}
              >
                Preview
              </button>
              <button
                onClick={() => {
                  console.log("🖱️ Code tab clicked, current activeTab:", activeTab);
                  setActiveTab('code');
                }}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                  activeTab === "code"
                    ? "bg-white text-strong shadow-sm border border-default"
                    : "text-muted hover:text-body"
                }`}
              >
                Code
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* GitHub Connect Button */}
            {projectStatus === "ready" && (
              <div className="flex items-center">
                <Dialog>
                  <DialogTrigger
                    aria-label="Connect GitHub"
                    className="flex items-center justify-center text-gray-800 hover:text-gray-900 transition-transform duration-200 hover:cursor-pointer hover:scale-105 rounded-md "
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="60" height="60" viewBox="0 0 72 72" className="w-13 h-13 fill-current">
                      <path d="M 36 12 C 22.745 12 12 22.745 12 36 C 12 49.255 22.745 60 36 60 C 49.255 60 60 49.255 60 36 C 60 22.745 49.255 12 36 12 z M 36 20 C 44.837 20 52 27.163 52 36 C 52 43.284178 47.128298 49.420174 40.46875 51.355469 C 40.198559 51.103128 39.941627 50.74363 39.953125 50.285156 C 39.980125 49.233156 39.953125 46.778953 39.953125 45.876953 C 39.953125 44.328953 38.972656 43.230469 38.972656 43.230469 C 38.972656 43.230469 46.654297 43.316141 46.654297 35.119141 C 46.654297 31.957141 45.003906 30.310547 45.003906 30.310547 C 45.003906 30.310547 45.872125 26.933953 44.703125 25.501953 C 43.393125 25.359953 41.046922 26.753297 40.044922 27.404297 C 40.044922 27.404297 38.457406 26.753906 35.816406 26.753906 C 33.175406 26.753906 31.587891 27.404297 31.587891 27.404297 C 30.586891 26.753297 28.239687 25.360953 26.929688 25.501953 C 25.760688 26.933953 26.628906 30.310547 26.628906 30.310547 C 26.628906 30.310547 24.974609 31.956141 24.974609 35.119141 C 24.974609 43.316141 32.65625 43.230469 32.65625 43.230469 C 32.65625 43.230469 31.782197 44.226723 31.693359 45.652344 C 31.180078 45.833418 30.48023 46.048828 29.8125 46.048828 C 28.2025 46.048828 26.978297 44.483766 26.529297 43.759766 C 26.086297 43.045766 25.178031 42.447266 24.332031 42.447266 C 23.775031 42.447266 23.503906 42.726922 23.503906 43.044922 C 23.503906 43.362922 24.285781 43.585781 24.800781 44.175781 C 25.887781 45.420781 25.866281 48.21875 29.738281 48.21875 C 30.196553 48.21875 31.021102 48.11542 31.677734 48.025391 C 31.674106 48.90409 31.663893 49.74536 31.677734 50.285156 C 31.688158 50.700354 31.476914 51.032045 31.236328 51.279297 C 24.726159 49.25177 20 43.177886 20 36 C 20 27.163 27.163 20 36 20 z"></path>
                    </svg>
                  </DialogTrigger>

                  <DialogContent className="bg-white w-[95vw] sm:max-w-3xl max-w-[95vw] max-h-[85vh] overflow-auto p-0">
                    <GitHubModel projectId={projectId} clerkId={clerkId} />
                  </DialogContent>
                </Dialog>
              </div>
            )}
            
            {/* Deploy Button */}
            <div className="relative flex items-center">
              <button
                onClick={handleDeploy}
                disabled={!canDeploy || isDeploying}
                className={`btn p-1.5 h-8 flex items-center justify-center hover:cursor-pointer ${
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
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span className="text-xs">Publish...</span>
                  </div>
                ) : deploymentUrl ? (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-3 h-3" />
                    <span className="text-xs">Live</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Rocket className="w-3 h-3" />
                    <span className="text-xs">Publish</span>
                  </div>
                )}
              </button>
              {/* Temporary Success Notification */}
              {deploymentUrl && (
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 z-90">
                  <div className="bg-green-100 border border-green-300 rounded-lg px-3 py-2 shadow-lg animate-in fade-in-0 zoom-in-95 duration-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-green-800">
                        Production Deployed
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Copy Link Button */}
            {shareAbleUrl && (
              <div className="flex items-center">
                <CopyLinkButton link={shareAbleUrl}/>
              </div>
            )}
            
            {/* Open in New Tab Link */}
            {previewUrl && (
              <div className="flex items-center">
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-8 h-8 text-primary hover:text-primary-dark transition-colors rounded-md hover:bg-primary-subtle"
                  title="Open in new tab"
                >
                  <ExternalLink className="w-5 h-5 text-primary hover:scale-105 transition-transform duration-200" />
                </a>
              </div>
            )}
            
            {/* Credits Indicator */}
            <div className="flex items-center">
              <Credit value={credits} />
            </div>
            
            {/* Account Menu - Top Right */}
            <div className="flex items-center">
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "w-8 h-8",
                    userButtonPopoverCard: "bg-white border-slate-300",
                    userButtonPopoverText: "text-slate-800",
                  },
                }}
              />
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
                <img src="/main.png" alt="CodePup Logo" className="object-contain w-20 h-20 mx-auto mb-4 animate-bounce"  />
                <h3 className="text-lg font-semibold text-strong mb-2">
                  Deploying to Production
                </h3>
                <p className="text-muted mb-4">
                  Your app is being deployed to Vercel...
                </p>
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm text-muted">Please wait...</span>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content */}
          {activeTab === "preview" ? (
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
                    <div className={`w-16 h-16 bg-neutral-tile rounded-lg mx-auto mb-4 flex items-center justify-center ${isWorkflowActive ? "puppy-bounce" : ""}`}>
                      <img
                        src="/main.png"
                        alt="CodePup Logo"
                        className="object-contain"
                        style={{ width: "100%", height: "100%" }}
                      />
                    </div>
                    <h3 className="text-lg font-semibold text-strong mb-2">
                      Preview Not Available Yet
                    </h3>
                    <p className="text-muted mb-4 text-sm leading-relaxed">
                      Preview will be shown after generation. Please wait 5-7 mins. We'll email you when generation is completed.
                    </p>
                    
                    {/* Countdown Timer */}
                    {isWorkflowActive && !previewUrl && countdownTime > 0 && (
                      <div className="text-center">
                        {/* Timer label */}
                        <div className="text-muted text-sm mb-3 uppercase tracking-wide">Time Remaining</div>
                        
                        {/* Timer container with glassmorphism */}
                        <div className="bg-surface-overlay backdrop-blur-sm border border-default-weak rounded-xl shadow-lg p-6 mx-auto w-fit mb-4 timer-breathe">
                          <div className="text-6xl font-mono font-black text-strong tracking-wider">
                            {formatCountdown(countdownTime)}
                          </div>
                        </div>
                        
                        {/* Progress indicator */}
                        <div className="w-32 h-1 bg-subtle rounded-full mx-auto overflow-hidden">
                          <div className="h-full bg-primary rounded-full transition-all duration-1000" 
                               style={{width: `${((600 - countdownTime) / 600) * 100}%`}}></div>
                        </div>
                      </div>
                    )}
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
                        : "The generated code will be shown here"}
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
                  {getWorkflowSteps(projectScope)?.map((step, idx) => {
                    const stepsConfig = getWorkflowSteps(projectScope) || [];
                    const currentIndex = stepsConfig.findIndex(s => s.name === currentWorkflowStep);
                    const stepData = workflowSteps.find(
                      (s) => s.step === step.name
                    );
                    const isActive = currentWorkflowStep === step.name;
                    const isCompleteRaw = !!stepData?.isComplete;
                    const isCompleteDerived =
                      projectStatus === "ready" || streamingProgress === 100 ||
                      (currentIndex > -1 && idx < currentIndex);
                    const isComplete = isCompleteRaw || isCompleteDerived;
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
    {/* Insufficient credits modal */}
    {insufficientOpen && (
      <RewardModal
        message={insufficientMessage || (
          <>
            ⚠️ <span className="font-semibold text-red-600">Insufficient credits</span>
          </>
        )}
        onClose={() => setInsufficientOpen(false)}
      />
    )}
  </>
);
};

export default ChatPage;
