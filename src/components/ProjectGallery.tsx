import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  Home,
  LayoutGrid,
  Grid3X3,
  Search,
  Eye,
  ExternalLink,
  Heart,
  Calendar,
  Loader,
  User,
  Tag,
  Linkedin,
  Twitter,
  Filter,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth, useUser, SignInButton } from "@clerk/clerk-react";

// Type definitions - aligned with backend
interface HackathonPost {
  id: number;
  name: string;
  deployedLink: string;
  description: string;
  shareableLink: string;
  likes: number;
  userId: number;
  createdAt: string;
  linkedinPostUrl?: string;
  twitterPostUrl?: string;
  tags: string;
  userName?: string;
  user?: {
    id: number;
    clerkId: string;
    email: string;
    firstName: string;
    lastName: string;
  };
}

interface ApiResponse {
  success: boolean;
  data: HackathonPost[];
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
}

interface ProjectCardProps {
  project: HackathonPost;
  onLike: (projectId: number, newLikeStatus: boolean) => void;
  isLiked?: boolean;
}

const ProjectCard: React.FC<ProjectCardProps & { formatTagForDisplay: (tag: string) => string }> = ({
  project,
  onLike,
  isLiked = false,
  formatTagForDisplay,
}) => {
  const [localLikes, setLocalLikes] = useState<number>(project.likes);
  const [localIsLiked, setLocalIsLiked] = useState<boolean>(isLiked);
  const [isLiking, setIsLiking] = useState<boolean>(false);
  const { getToken, isSignedIn } = useAuth();
  const { user } = useUser();
  const navigate = useNavigate();

  const handleLike = async (): Promise<void> => {
    if (isLiking) return;

    if (!isSignedIn) {
      return;
    }

    try {
      setIsLiking(true);
      
      // Check if token is valid
      const token = await getToken();
      if (!token || !user?.id) {
        throw new Error("Authentication required. Please sign in again.");
      }

      // Store original values for rollback
      const originalIsLiked = localIsLiked;
      const originalLikes = localLikes;

      // Optimistic UI update
      const newLikeStatus = !localIsLiked;
      setLocalIsLiked(newLikeStatus);
      setLocalLikes((prev) => (localIsLiked ? prev - 1 : prev + 1));

      // Create AbortController for timeout handling
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      // Call API to like the post with retry logic
      let retryCount = 0;
      const maxRetries = 2;

      while (retryCount <= maxRetries) {
        try {
          const response = await fetch(
            `${import.meta.env.VITE_BASE_URL}/api/hackathon/${project.id}/like`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({ clerkId: user.id }),
              signal: controller.signal,
            }
          );

          clearTimeout(timeoutId);

          if (!response.ok) {
            // Handle specific error cases
            const result = await response.json();
            
            if (result.error === "You have already liked this post") {
              setLocalIsLiked(true);
              setLocalLikes(project.likes);
              return;
            }

            // Retry on server errors
            if (response.status >= 500 && retryCount < maxRetries) {
              retryCount++;
              await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 500)); // Exponential backoff
              continue;
            }

            // Revert if API call fails
            setLocalIsLiked(originalIsLiked);
            setLocalLikes(originalLikes);
            throw new Error(result.error || `Failed to like project: ${response.status}`);
          }

          // Success - update with server response
          const result = await response.json();
          setLocalLikes(result.data.likes);
          setLocalIsLiked(true);

          // Update parent component
          onLike(project.id, true);
          return;

        } catch (fetchError) {    //@ts-ignore
          if (fetchError.name === 'AbortError') {
            if (retryCount < maxRetries) {
              retryCount++;
              await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 500));
              continue;
            }
            throw new Error("Request timeout. Please try again.");
          }
          
          // Retry on network errors
          if (retryCount < maxRetries) {
            retryCount++;
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 500));
            continue;
          }
          
          throw fetchError;
        }
      }

    } catch (error) {
      // Revert optimistic update on error
      setLocalIsLiked(isLiked);
      setLocalLikes(project.likes);
      
       //@ts-ignore
      if (error.message !== "Authentication required. Please sign in again.") {  //@ts-ignore
        console.warn("Like action failed:", error.message);
      }
    } finally {
      setIsLiking(false);
    }
  };

  // Format date
  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Generate consistent background colors based on project ID

  return (
    <div 
      className="relative group rounded-xl shadow-lg overflow-hidden bg-gray-900 cursor-pointer" 
      style={{ aspectRatio: '4/3', minHeight: '320px' }}
      onClick={() => navigate(`/project/${project.id}`)}
    >
      {/* Iframe covering full background */}
      <iframe
        src={project.deployedLink}
        className="absolute inset-0 w-full h-full border-0"
        title={project.name}
        style={{
          transform: 'scale(0.75)',
          transformOrigin: '0 0',
          width: '133.33%',
          height: '133.33%'
        }}
      />

      {/* Overlay with details - hidden by default, visible on hover */}
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-between p-4 text-white">
        {/* Top section with project details */}
        <div>
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-xl font-bold flex-1">{project.name}</h3>
            {project.tags && (
              <span className="bg-emerald-500 text-white px-2 py-1 rounded-full text-xs font-medium ml-2 flex items-center">
                <Tag className="w-3 h-3 mr-1" />
                {formatTagForDisplay(project.tags)}
              </span>
            )}
          </div>
          <p className="text-sm opacity-90 mb-4 line-clamp-2">
            {project.description}
          </p>

          <div className="flex items-center justify-between text-sm mb-2">
            <span className="flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              {formatDate(project.createdAt)}
            </span>
            <span className="flex items-center">
              <User className="w-4 h-4 mr-1" />
              {project.userName ||
                project.user?.firstName ||
                project.user?.email.split("@")[0]}
            </span>
          </div>

          {/* Social Links */}
          {(project.linkedinPostUrl || project.twitterPostUrl) && (
            <div className="flex items-center space-x-2 text-sm">
              {project.linkedinPostUrl && (
                <a
                  href={project.linkedinPostUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center text-blue-300 hover:text-blue-100 transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Linkedin className="w-4 h-4 mr-1" />
                  LinkedIn
                </a>
              )}
              {project.twitterPostUrl && (
                <a
                  href={project.twitterPostUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center text-sky-300 hover:text-sky-100 transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Twitter className="w-4 h-4 mr-1" />
                  Twitter
                </a>
              )}
            </div>
          )}
        </div>

        {/* Bottom section with like button only */}
        <div className="flex items-center justify-end">
          <div className="flex items-center space-x-2">
            {!isSignedIn ? (
              <SignInButton mode="modal">
                <button 
                  className="bg-white/20 backdrop-blur-sm rounded-lg p-2 flex items-center space-x-1 hover:bg-white/30 transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Heart className="w-4 h-4 text-white" />
                  <span className="text-sm">{localLikes}</span>
                </button>
              </SignInButton>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleLike();
                }}
                disabled={isLiking}
                className="bg-white/20 backdrop-blur-sm rounded-lg p-2 flex items-center space-x-1 hover:bg-white/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Heart
                  className={`w-4 h-4 ${
                    localIsLiked ? "fill-red-500 text-red-500" : "text-white"
                  }`}
                />
                <span className="text-sm">{localLikes}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ProjectGallery: React.FC = () => {
  const [projects, setProjects] = useState<HackathonPost[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<HackathonPost[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedTag, setSelectedTag] = useState<string>("");
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [likedProjects, setLikedProjects] = useState<Set<number>>(new Set());
  const navigate = useNavigate();
  const { getToken } = useAuth();

  // Fallback tags in case API fails - must match backend format
  const fallbackTags = [
    "Portfolio",
    "Gamest",
    "Productivity",
    "Travel",
    "UI-Component",
    "Fitness",
    "devtools",
    "AI",
    "social",
    "Finance",
    "Dashboards",
    "B2B-Apps",
    "eCommerce",
    "Internal-Tools",
    "other"
  ];

  // Function to convert backend tag format to display format
  const formatTagForDisplay = (tag: string): string => {
    const tagMap: Record<string, string> = {
      "Portfolio": "Portfolio",
      "Gamest": "Games",
      "Productivity": "Productivity",
      "Travel": "Travel",
      "UI-Component": "UI Component",
      "Fitness": "Fitness",
      "devtools": "Developer Tools",
      "AI": "AI",
      "social": "Social",
      "Finance": "Finance",
      "Dashboards": "Dashboards",
      "B2B-Apps": "B2B Apps",
      "eCommerce": "E-Commerce",
      "Internal-Tools": "Internal Tools",
      "other": "Other",
    };
    return (
      tagMap[tag] ||
      tag
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ")
    );
  };
  const fetchProjects = async (
    pageNum: number = 1,
    append: boolean = false
  ): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      // Get token (optional for public route)
      const token = await getToken();

      const url = `${import.meta.env.VITE_BASE_URL}/api/hackathon?page=${pageNum}&limit=12`;

      // Retry logic for fetching projects
      let retryCount = 0;
      const maxRetries = 3;

      while (retryCount <= maxRetries) {
        try {
          // Create AbortController for timeout
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout

          // Build headers conditionally based on token availability
          const headers: Record<string, string> = {
            "Content-Type": "application/json",
          };
          
          if (token) {
            headers.Authorization = `Bearer ${token}`;
          }

          const response = await fetch(url, {
            method: "GET",
            headers,
            signal: controller.signal,
          });

          clearTimeout(timeoutId);

          if (!response.ok) {
            // Retry on server errors
            if (response.status >= 500 && retryCount < maxRetries) {
              retryCount++;
              await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
              continue;
            }
            
            if (response.status === 429) {
              throw new Error("Too many requests. Please wait a moment and try again.");
            }
            
            throw new Error(`Failed to load projects (${response.status})`);
          }

          const contentType = response.headers.get("content-type");
          if (!contentType || !contentType.includes("application/json")) {
            throw new Error("Invalid server response format");
          }

          const data: ApiResponse = await response.json();

          if (data.success && data.data) {
            if (append) {
              setProjects((prev) => [...prev, ...data.data]);
              setFilteredProjects((prev) => [...prev, ...data.data]);
            } else {
              setProjects(data.data);
              setFilteredProjects(data.data);
            }

            // Check if there are more pages
            if (data.pagination && data.data.length < data.pagination.limit) {
              setHasMore(false);
            } else {
              setHasMore(data.data.length === 12);
            }
            return; // Success, exit retry loop
          } else {
            throw new Error(data.error || "Invalid response from server");
          }

        } catch (fetchError) {     //@ts-ignore
          if (fetchError.name === 'AbortError') {
            if (retryCount < maxRetries) {
              retryCount++;
              await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
              continue;
            }
            throw new Error("Request timeout. Please check your connection.");
          }

           //@ts-ignore
          if (retryCount < maxRetries && !fetchError.message.includes("429")) {
            retryCount++;
            await new Promise(resolve => setTimeout(resolve, Math.pow(2, retryCount) * 1000));
            continue;
          }

          throw fetchError;
        }
      }

    } catch (err) {
      console.warn("Failed to fetch projects:", err);

      let errorMessage = "Failed to load projects. Please try again.";
      if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Load projects and tags on component mount
  useEffect(() => {
    fetchProjects(1, false);
    fetchTags();
  }, []);

  // Fetch available tags
  const fetchTags = async (): Promise<void> => {
    try {
      console.log("Fetching tags from:", `${import.meta.env.VITE_BASE_URL}/api/hackathon/tags`);
      const response = await fetch(
        `${import.meta.env.VITE_BASE_URL}/api/hackathon/tags`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Tags API response:", data);

      if (data.success && Array.isArray(data.data)) {
        setAvailableTags(data.data);
        console.log("Tags loaded successfully:", data.data);
      } else {
        console.log("Invalid tags response, using fallback");
        setAvailableTags(fallbackTags);
      }
    } catch (error) {
      console.error("Error fetching tags:", error);
      console.log("Using fallback tags due to error");
      setAvailableTags(fallbackTags);
    }
  };

  // Filter projects based on search query and selected tag
  useEffect(() => {
    let filtered = projects;

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (project) =>
          project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          project.description
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          project.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          project.user?.firstName
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          project.user?.email
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          project.tags?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply tag filter
    if (selectedTag) {
      filtered = filtered.filter((project) => project.tags === selectedTag);
    }

    setFilteredProjects(filtered);
  }, [searchQuery, selectedTag, projects]);

  const handleLike = (projectId: number, isLiked: boolean): void => {
    // Update local state to reflect the like
    setProjects((prev) =>
      prev.map((project) =>
        project.id === projectId
          ? {
              ...project,
              likes: isLiked ? project.likes + 1 : project.likes - 1,
            }
          : project
      )
    );

    // Update liked projects set
    if (isLiked) {
      setLikedProjects((prev) => new Set(prev).add(projectId));
    } else {
      setLikedProjects((prev) => {
        const newSet = new Set(prev);
        newSet.delete(projectId);
        return newSet;
      });
    }
  };

  const handleLoadMore = (): void => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchProjects(nextPage, true);
  };


  if (loading && projects.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-8 h-8 text-emerald-600 animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading amazing projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate("/")}
            className="flex items-center text-slate-600 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            <span className="font-medium">Back to Home</span>
          </button>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-emerald-500 text-white px-4 py-2 rounded-lg">
              <LayoutGrid className="w-4 h-4" />
              <Grid3X3 className="w-4 h-4" />
            </div>
            <button
              onClick={() => navigate("/")}
              className="flex items-center text-slate-600 hover:text-slate-800 transition-colors"
            >
              <Home className="w-5 h-5 mr-2" />
              <span className="font-medium">Home</span>
            </button>
          </div>
        </div>

        {/* Title Section */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <h1 className="text-5xl font-bold text-emerald-600">
              Project Gallery
            </h1>
            <span className="ml-4 text-2xl">✨</span>
          </div>
          <p className="text-slate-600 text-lg mb-6">
            Discover amazing projects built by our talented community of
            creators
          </p>

        </div>

        {/* Search and Filter Bar */}
        <div className="max-w-4xl mx-auto mb-12 space-y-4">
          {/* Search Bar */}
          <div className="bg-white rounded-xl shadow-lg p-2 flex items-center">
            <div className="flex-1 flex items-center">
              <Search className="w-5 h-5 text-slate-400 ml-4 mr-3" />
              <input
                type="text"
                placeholder="Search projects by name, description, creator, or tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 py-3 text-slate-700 placeholder-slate-400 outline-none"
              />
            </div>
          </div>

          {/* Tag Filter */}
          <div className="flex items-center justify-center">
            <div className="flex items-center space-x-2 bg-white rounded-xl shadow-lg p-4">
              <Filter className="w-5 h-5 text-slate-600" />
              <span className="text-slate-700 font-medium">Filter by tag:</span>
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-700 outline-none focus:border-emerald-500 transition-colors"
              >
                <option value="">All Tags</option>
                {availableTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {formatTagForDisplay(tag)}
                  </option>
                ))}
              </select>
              {selectedTag && (
                <button
                  onClick={() => setSelectedTag("")}
                  className="text-slate-500 hover:text-slate-700 text-sm underline"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Refresh Button */}
        <div className="flex justify-center mb-8">
          <button
            onClick={() => {
              setPage(1);
              fetchProjects(1, false);
            }}
            disabled={loading}
            className="bg-white text-slate-600 px-4 py-2 rounded-lg shadow hover:shadow-md transition-shadow disabled:opacity-50 flex items-center"
          >
            {loading ? <Loader className="w-4 h-4 animate-spin mr-2" /> : "🔄 "}
            Refresh Projects
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="max-w-7xl mx-auto mb-8">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <p className="font-medium">Error loading projects:</p>
            <p className="text-sm">{error}</p>
            <button
              onClick={() => {
                setPage(1);
                fetchProjects(1, false);
              }}
              className="mt-2 bg-red-600 text-white px-4 py-2 rounded text-sm hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Projects Grid */}
      <div className="max-w-7xl mx-auto">
        {filteredProjects.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onLike={handleLike}
                  isLiked={likedProjects.has(project.id)}
                  formatTagForDisplay={formatTagForDisplay}
                />
              ))}
            </div>

            {/* Load More Button */}
            {hasMore && !searchQuery && (
              <div className="flex justify-center mt-12">
                <button
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center"
                >
                  {loading ? (
                    <Loader className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  Load More Projects
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <div className="text-slate-400 mb-4">
              <Search className="w-16 h-16 mx-auto mb-4 opacity-50" />
            </div>
            {searchQuery ? (
              <>
                <h3 className="text-xl font-semibold text-slate-600 mb-2">
                  No projects found
                </h3>
                <p className="text-slate-500 mb-4">
                  No projects match your search for "{searchQuery}"
                </p>
                <button
                  onClick={() => setSearchQuery("")}
                  className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  Show All Projects
                </button>
              </>
            ) : (
              <>
                <h3 className="text-xl font-semibold text-slate-600 mb-2">
                  No projects yet
                </h3>
                <p className="text-slate-500 mb-4">
                  Be the first to submit an amazing project!
                </p>
                <button
                  onClick={() => navigate("/submit")}
                  className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  Submit Your Project
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectGallery;