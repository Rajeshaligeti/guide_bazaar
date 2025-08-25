import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Search, PiggyBank, Wallet, TrendingUp, RotateCcw, Filter, SortAsc, Video, Play, Clock, ExternalLink, Star, Calendar, ChevronDown, ChevronUp, Loader2, AlertCircle } from "lucide-react";
import { useEffect, useState, useCallback, useMemo } from "react";

export interface VideoData {
  id: string;
  title: string;
  url: string;
  category: 'investing' | 'budgeting' | 'insurance';
  type: 'video' | 'short';
  tags: string[];
  isRecommended?: boolean;
  isRecent?: boolean;
  isPopular?: boolean;
}

// YouTube API Configuration
const YOUTUBE_API_KEY = 'AIzaSyCTf9Aln-6blqPRit_LEiwLoZ2X6fKJSkI'; // Replace with your actual API key
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

// YouTube API Service
class YouTubeApiService {
  private async makeRequest(endpoint: string, params: Record<string, any>) {
    try {
      const url = new URL(`${YOUTUBE_API_BASE}${endpoint}`);
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });

      const response = await fetch(url.toString());
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('YouTube API Error:', error);
      throw new Error('Failed to fetch YouTube data');
    }
  }

  async searchVideos(query: string, maxResults = 20, order = 'relevance') {
    const params = {
      key: YOUTUBE_API_KEY,
      part: 'snippet',
      type: 'video',
      q: query,
      maxResults,
      order,
      safeSearch: 'strict',
      regionCode: 'US',
      videoDefinition: 'any',
      videoCaption: 'any'
    };

    const data = await this.makeRequest('/search', params);
    return data.items || [];
  }

  async getVideoDetails(videoIds: string[]) {
    if (videoIds.length === 0) return [];

    const params = {
      key: YOUTUBE_API_KEY,
      part: 'snippet,statistics,contentDetails',
      id: videoIds.join(','),
    };

    const data = await this.makeRequest('/videos', params);
    return data.items || [];
  }

  parseDuration(duration: string): number {
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;
    
    const hours = parseInt(match[1] || '0');
    const minutes = parseInt(match[2] || '0');
    const seconds = parseInt(match[3] || '0');
    
    return hours * 3600 + minutes * 60 + seconds;
  }

  extractTags(title: string, description: string, category: string): string[] {
    const text = `${title} ${description}`.toLowerCase();
    const allTags: string[] = [];

    const categoryKeywords = {
      investing: ['stocks', 'portfolio', 'investment', 'trading', 'market', 'finance', 'money', 'wealth', 'dividend', 'etf'],
      budgeting: ['budget', 'saving', 'expenses', 'planning', 'personal finance', 'money management', 'spending'],
      insurance: ['insurance', 'coverage', 'policy', 'protection', 'claims', 'premium', 'liability']
    };

    const generalKeywords = ['tips', 'guide', 'beginner', 'advanced', 'strategy', 'tutorial', 'explained', 'basics', 'how to'];

    categoryKeywords[category as keyof typeof categoryKeywords]?.forEach(keyword => {
      if (text.includes(keyword)) {
        allTags.push(keyword);
      }
    });

    generalKeywords.forEach(keyword => {
      if (text.includes(keyword)) {
        allTags.push(keyword);
      }
    });

    allTags.push(category);
    return [...new Set(allTags)].slice(0, 5);
  }

  convertToVideoData(youtubeItems: any[], category: 'investing' | 'budgeting' | 'insurance', videoDetails?: any[]): VideoData[] {
    return youtubeItems.map((item, index) => {
      const videoId = item.id?.videoId || item.id;
      const details = videoDetails?.find(d => d.id === videoId);
      const duration = details?.contentDetails?.duration || '';
      const viewCount = parseInt(details?.statistics?.viewCount || '0');
      const publishedAt = new Date(item.snippet.publishedAt);
      const daysOld = (Date.now() - publishedAt.getTime()) / (1000 * 60 * 60 * 24);

      const durationSeconds = this.parseDuration(duration);
      const isShort = durationSeconds > 0 && durationSeconds < 60;

      const tags = this.extractTags(item.snippet.title, item.snippet.description || '', category);

      return {
        id: `yt-${videoId}`,
        title: item.snippet.title,
        url: `https://www.youtube.com/watch?v=${videoId}`,
        category,
        type: isShort ? 'short' : 'video',
        tags,
        isRecommended: viewCount > 100000 || item.snippet.channelTitle.toLowerCase().includes('official'),
        isRecent: daysOld < 30,
        isPopular: viewCount > 500000,
      } as VideoData;
    });
  }
}

// Fallback static data
export const videoDatabase: VideoData[] = [
  // Investing Videos
  {
    id: 'inv-1',
    title: 'Complete Guide to Investing for Beginners',
    url: 'https://www.youtube.com/watch?v=jw_CWHs2YDU',
    category: 'investing',
    type: 'video',
    tags: ['beginners', 'guide', 'stocks'],
    isRecommended: true,
    isPopular: true
  },
  {
    id: 'inv-2',
    title: 'Quick Investment Tips',
    url: 'https://www.youtube.com/shorts/2s9m8wVWo-U',
    category: 'investing',
    type: 'short',
    tags: ['tips', 'quick'],
    isPopular: true
  },
  {
    id: 'inv-3',
    title: 'Smart Investment Strategies',
    url: 'https://www.youtube.com/watch?v=Uw_QyeHo8f0',
    category: 'investing',
    type: 'video',
    tags: ['strategies', 'portfolio'],
    isRecommended: true,
    isPopular: true
  },
  {
    id: 'inv-4',
    title: 'Market Analysis Short',
    url: 'https://www.youtube.com/shorts/b5BsywkETfU',
    category: 'investing',
    type: 'short',
    tags: ['market', 'analysis']
  },
  {
    id: 'inv-5',
    title: 'Investment Fundamentals',
    url: 'https://www.youtube.com/shorts/HybyM8lY35E',
    category: 'investing',
    type: 'short',
    tags: ['fundamentals', 'basics']
  },

  // Budgeting Videos
  {
    id: 'bud-1',
    title: 'Budget Planning Tips',
    url: 'https://www.youtube.com/shorts/YrezhjFnC3o',
    category: 'budgeting',
    type: 'short',
    tags: ['planning', 'tips']
  },
  {
    id: 'bud-2',
    title: 'Money Saving Hacks',
    url: 'https://www.youtube.com/shorts/RIOcs8stB6w',
    category: 'budgeting',
    type: 'short',
    tags: ['saving', 'hacks']
  },
  {
    id: 'bud-3',
    title: 'Complete Budgeting Guide',
    url: 'https://www.youtube.com/watch?v=eKyAOjH3Crk',
    category: 'budgeting',
    type: 'video',
    tags: ['guide', 'complete', 'planning'],
    isRecommended: true,
    isPopular: true
  },
  {
    id: 'bud-4',
    title: 'Latest Budgeting Trends',
    url: 'https://www.youtube.com/shorts/jjiZF9T3n0A',
    category: 'budgeting',
    type: 'short',
    tags: ['trends', 'modern'],
    isRecommended: true,
    isRecent: true
  },
  {
    id: 'bud-5',
    title: 'Personal Finance Management',
    url: 'https://www.youtube.com/watch?v=IfpAjsytwy0',
    category: 'budgeting',
    type: 'video',
    tags: ['personal', 'finance', 'management'],
    isRecommended: true,
    isPopular: true
  },

  // Insurance Videos
  {
    id: 'ins-1',
    title: 'Insurance Basics Explained',
    url: 'https://www.youtube.com/shorts/HxwDB5d4el4',
    category: 'insurance',
    type: 'short',
    tags: ['basics', 'explained'],
    isRecommended: true
  },
  {
    id: 'ins-2',
    title: 'Insurance Types Overview',
    url: 'https://www.youtube.com/shorts/IcBV8TFyxks',
    category: 'insurance',
    type: 'short',
    tags: ['types', 'overview']
  },
  {
    id: 'ins-3',
    title: 'Comprehensive Insurance Guide',
    url: 'https://www.youtube.com/watch?v=jpAY1f_1A5M&t=120s',
    category: 'insurance',
    type: 'video',
    tags: ['comprehensive', 'guide', 'detailed'],
    isRecommended: true,
    isPopular: true
  },
  {
    id: 'ins-4',
    title: 'Insurance Planning Strategies',
    url: 'https://www.youtube.com/watch?v=qjXgpJpSlCc',
    category: 'insurance',
    type: 'video',
    tags: ['planning', 'strategies']
  },
  {
    id: 'ins-5',
    title: 'Latest Insurance Updates',
    url: 'https://www.youtube.com/watch?v=ifTxb9eY5jc',
    category: 'insurance',
    type: 'video',
    tags: ['updates', 'news'],
    isRecent: true
  }
];

interface SmartFiltersProps {
  selectedCategory: string;
  setSelectedCategory: (value: string) => void;
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  sortBy: string;
  setSortBy: (value: string) => void;
  filteredVideos?: VideoData[];
  onVideoFilter?: (videos: VideoData[]) => void;
}

const SmartFilters = ({ 
  selectedCategory, 
  setSelectedCategory, 
  searchQuery, 
  setSearchQuery,
  sortBy,
  setSortBy,
  filteredVideos,
  onVideoFilter
}: SmartFiltersProps) => {
  const [displayedVideos, setDisplayedVideos] = useState<VideoData[]>([]);
  const [showAllVideos, setShowAllVideos] = useState(false);
  const [youtubeVideos, setYoutubeVideos] = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);
  const INITIAL_VIDEO_COUNT = 6;

  // Initialize YouTube API service
  const youtubeApi = useMemo(() => new YouTubeApiService(), []);

  // Search queries for different categories
  const searchQueries = {
    investing: [
      'investing for beginners tutorial 2024',
      'stock market investing guide',
      'investment strategies portfolio'
    ],
    budgeting: [
      'budgeting tips personal finance',
      'how to budget money saving',
      'money management strategies'
    ],
    insurance: [
      'insurance explained beginners guide',
      'types of insurance coverage',
      'insurance planning tips'
    ]
  };

  // Fetch YouTube videos for category
  const fetchYouTubeVideos = useCallback(async (category?: 'investing' | 'budgeting' | 'insurance' | 'all') => {
    if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === 'your_youtube_api_key_here') {
      setError('YouTube API key not configured');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let allVideos: VideoData[] = [];

      if (category === 'all' || !category) {
        // Fetch videos for all categories
        for (const cat of ['investing', 'budgeting', 'insurance'] as const) {
          const queries = searchQueries[cat];
          for (const query of queries.slice(0, 1)) { // Limit to 1 query per category to avoid quota issues
            const youtubeItems = await youtubeApi.searchVideos(query, 8);
            const videoIds = youtubeItems.map(item => item.id.videoId);
            const videoDetails = await youtubeApi.getVideoDetails(videoIds);
            const convertedVideos = youtubeApi.convertToVideoData(youtubeItems, cat, videoDetails);
            allVideos.push(...convertedVideos);
          }
        }
      } else {
        // Fetch videos for specific category
        const queries = searchQueries[category];
        for (const query of queries.slice(0, 2)) { // Limit queries to avoid quota issues
          const youtubeItems = await youtubeApi.searchVideos(query, 10);
          const videoIds = youtubeItems.map(item => item.id.videoId);
          const videoDetails = await youtubeApi.getVideoDetails(videoIds);
          const convertedVideos = youtubeApi.convertToVideoData(youtubeItems, category, videoDetails);
          allVideos.push(...convertedVideos);
        }
      }

      // Remove duplicates
      const uniqueVideos = allVideos.filter((video, index, self) => 
        index === self.findIndex(v => v.id === video.id)
      );

      setYoutubeVideos(uniqueVideos);
    } catch (err) {
      console.error('YouTube fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch videos');
    } finally {
      setLoading(false);
    }
  }, [youtubeApi]);

  // Search YouTube videos
  const searchYouTubeVideos = useCallback(async (query: string, category?: 'investing' | 'budgeting' | 'insurance') => {
    if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === 'your_youtube_api_key_here') {
      return;
    }

    if (!query.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const searchQuery = category ? `${query} ${category} finance` : `${query} finance tutorial`;
      const youtubeItems = await youtubeApi.searchVideos(searchQuery, 20);
      const videoIds = youtubeItems.map(item => item.id.videoId);
      const videoDetails = await youtubeApi.getVideoDetails(videoIds);
      
      // Auto-categorize based on content
      const categorizedVideos = youtubeItems.map((item, index) => {
        const text = `${item.snippet.title} ${item.snippet.description || ''}`.toLowerCase();
        
        let detectedCategory: 'investing' | 'budgeting' | 'insurance' = 'investing';
        if (text.includes('budget') || text.includes('saving') || text.includes('expense')) {
          detectedCategory = 'budgeting';
        } else if (text.includes('insurance') || text.includes('coverage') || text.includes('policy')) {
          detectedCategory = 'insurance';
        } else if (text.includes('invest') || text.includes('stock') || text.includes('portfolio')) {
          detectedCategory = 'investing';
        }

        return { ...item, detectedCategory };
      });

      const allVideos: VideoData[] = [];
      for (const item of categorizedVideos) {
        const convertedVideos = youtubeApi.convertToVideoData(
          [item], 
          category || item.detectedCategory, 
          videoDetails
        );
        allVideos.push(...convertedVideos);
      }

      setYoutubeVideos(allVideos);
    } catch (err) {
      console.error('YouTube search error:', err);
      setError(err instanceof Error ? err.message : 'Failed to search videos');
    } finally {
      setLoading(false);
    }
  }, [youtubeApi]);

  // Combine YouTube videos with fallback data
  const allVideos = useMemo(() => {
    if (youtubeVideos.length > 0) {
      return youtubeVideos;
    }
    return videoDatabase; // Fallback to static data
  }, [youtubeVideos]);

  // Filter and sort videos based on current selections
  const getFilteredVideos = () => {
    let filtered = [...allVideos];
    
    // Filter by category
    if (selectedCategory !== 'all' && selectedCategory !== 'videos') {
      filtered = filtered.filter(video => video.category === selectedCategory);
    }
    
    // Special handling for 'videos' category - only show full videos, not shorts
    if (selectedCategory === 'videos') {
      filtered = filtered.filter(video => video.type === 'video');
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(video => 
        video.title.toLowerCase().includes(query) ||
        video.tags.some(tag => tag.toLowerCase().includes(query)) ||
        video.category.toLowerCase().includes(query)
      );
    }
    
    // Sort videos
    switch (sortBy) {
      case 'popular':
        filtered.sort((a, b) => {
          if (a.isPopular && !b.isPopular) return -1;
          if (!a.isPopular && b.isPopular) return 1;
          return 0;
        });
        break;
      case 'recent':
        filtered.sort((a, b) => {
          if (a.isRecent && !b.isRecent) return -1;
          if (!a.isRecent && b.isRecent) return 1;
          return 0;
        });
        break;
      case 'recommended':
        filtered.sort((a, b) => {
          if (a.isRecommended && !b.isRecommended) return -1;
          if (!a.isRecommended && b.isRecommended) return 1;
          return 0;
        });
        break;
      case 'duration-short':
        filtered = filtered.filter(video => video.type === 'short');
        break;
      case 'duration-long':
        filtered = filtered.filter(video => video.type === 'video');
        break;
    }
    
    return filtered;
  };

  // Initial load of YouTube videos
  useEffect(() => {
    fetchYouTubeVideos('all');
  }, [fetchYouTubeVideos]);

  // Handle category changes
  useEffect(() => {
    if (selectedCategory !== 'all' && selectedCategory !== 'videos') {
      fetchYouTubeVideos(selectedCategory as 'investing' | 'budgeting' | 'insurance');
    }
  }, [selectedCategory, fetchYouTubeVideos]);

  // Handle search with debouncing
  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    if (searchQuery.trim()) {
      const timeout = setTimeout(() => {
        const category = selectedCategory !== 'all' && selectedCategory !== 'videos' 
          ? selectedCategory as 'investing' | 'budgeting' | 'insurance'
          : undefined;
        searchYouTubeVideos(searchQuery, category);
      }, 1000); // 1 second debounce

      setSearchTimeout(timeout);
    }

    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchQuery, selectedCategory, searchYouTubeVideos]);

  // Update displayed videos when filters change
  useEffect(() => {
    const filtered = getFilteredVideos();
    setDisplayedVideos(filtered);
    setShowAllVideos(false);
    if (onVideoFilter) {
      onVideoFilter(filtered);
    }
  }, [allVideos, selectedCategory, searchQuery, sortBy]);

  const handleSortChange = (value: string) => {
    setSortBy(value);
  };

  const getYouTubeThumbnail = (url: string) => {
    const videoId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([^&\n?#]+)/)?.[1];
    return videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : '/placeholder.svg';
  };

  const getVideoDuration = (type: 'video' | 'short') => {
    return type === 'short' ? '< 1 min' : '5-15 min';
  };

  const openVideo = (url: string) => {
    window.open(url, '_blank');
  };

  const shouldShowVideos = selectedCategory === 'all' || selectedCategory === 'videos' || selectedCategory === 'investing' || selectedCategory === 'budgeting' || selectedCategory === 'insurance' || searchQuery.trim();

  // Get videos to display (limited or all)
  const videosToShow = showAllVideos ? displayedVideos : displayedVideos.slice(0, INITIAL_VIDEO_COUNT);
  const hasMoreVideos = displayedVideos.length > INITIAL_VIDEO_COUNT;

  return (
    <motion.div 
      className="space-y-6 md:space-y-8 w-full overflow-x-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
    >
      {/* Search Bar - Prominent */}
      <div className="relative max-w-2xl mx-auto px-4 w-full">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl md:rounded-2xl blur-xl"></div>
        <div className="relative bg-gradient-to-br from-gray-900 via-black to-gray-900 backdrop-blur-sm rounded-xl md:rounded-2xl p-1 shadow-lg border border-purple-500/30 w-full">
          <div className="relative w-full">
            <Search className="absolute left-4 md:left-6 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 md:h-5 md:w-5 flex-shrink-0" />
            {loading && (
              <Loader2 className="absolute right-4 md:right-6 top-1/2 transform -translate-y-1/2 text-purple-400 h-4 w-4 md:h-5 md:w-5 animate-spin flex-shrink-0" />
            )}
            <Input
              type="text"
              placeholder="Search for finance videos, topics, or tips..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 md:pl-14 pr-12 md:pr-14 py-3 md:py-4 text-base md:text-lg bg-transparent border-0 focus:ring-0 placeholder:text-gray-400 w-full text-white focus:border-purple-500"
            />
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mx-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-400 flex-shrink-0" />
          <div>
            <p className="text-red-400 text-sm font-medium">YouTube API Error</p>
            <p className="text-red-300 text-xs mt-1">{error}. Using fallback content.</p>
          </div>
        </div>
      )}

      {/* Filters Row */}
      <div className="flex flex-col gap-6 bg-gradient-to-br from-gray-900 via-black to-gray-900 backdrop-blur-sm rounded-xl md:rounded-2xl p-4 md:p-6 shadow-lg border border-gray-700/50 mx-4 w-[calc(100%-2rem)] max-w-none">
        {/* Category Filters */}
        <div className="w-full overflow-x-hidden">
          <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
            <Filter className="h-4 w-4 md:h-5 md:w-5 text-purple-400 flex-shrink-0" />
            <span className="font-semibold text-white text-sm md:text-base">Categories</span>
          </div>
          <ToggleGroup 
            type="single" 
            value={selectedCategory} 
            onValueChange={(val) => val && setSelectedCategory(val)}
            className="grid grid-cols-2 gap-2 w-full"
          >
            <ToggleGroupItem 
              value="all" 
              className="data-[state=on]:bg-gradient-to-r data-[state=on]:from-purple-500 data-[state=on]:to-pink-500 data-[state=on]:text-white border-gray-600 hover:border-purple-400 transition-all duration-300 rounded-lg md:rounded-xl px-3 md:px-4 py-2 text-xs md:text-sm min-h-[44px] w-full bg-gray-800/50 text-gray-300 hover:bg-gray-700/50"
            >
              <RotateCcw className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
              All Topics
            </ToggleGroupItem>
            <ToggleGroupItem 
              value="investing" 
              className="data-[state=on]:bg-gradient-to-r data-[state=on]:from-purple-500 data-[state=on]:to-pink-500 data-[state=on]:text-white border-gray-600 hover:border-purple-400 transition-all duration-300 rounded-lg md:rounded-xl px-3 md:px-4 py-2 text-xs md:text-sm min-h-[44px] w-full bg-gray-800/50 text-gray-300 hover:bg-gray-700/50"
            >
              <PiggyBank className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
              Investing
            </ToggleGroupItem>
            <ToggleGroupItem 
              value="budgeting" 
              className="data-[state=on]:bg-gradient-to-r data-[state=on]:from-purple-500 data-[state=on]:to-pink-500 data-[state=on]:text-white border-gray-600 hover:border-purple-400 transition-all duration-300 rounded-lg md:rounded-xl px-3 md:px-4 py-2 text-xs md:text-sm min-h-[44px] w-full bg-gray-800/50 text-gray-300 hover:bg-gray-700/50"
            >
              <Wallet className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
              Budgeting
            </ToggleGroupItem>
            <ToggleGroupItem 
              value="insurance" 
              className="data-[state=on]:bg-gradient-to-r data-[state=on]:from-purple-500 data-[state=on]:to-pink-500 data-[state=on]:text-white border-gray-600 hover:border-purple-400 transition-all duration-300 rounded-lg md:rounded-xl px-3 md:px-4 py-2 text-xs md:text-sm min-h-[44px] w-full bg-gray-800/50 text-gray-300 hover:bg-gray-700/50"
            >
              <TrendingUp className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
              Insurance
            </ToggleGroupItem>
            <ToggleGroupItem 
              value="videos" 
              className="data-[state=on]:bg-gradient-to-r data-[state=on]:from-purple-500 data-[state=on]:to-pink-500 data-[state=on]:text-white border-gray-600 hover:border-purple-400 transition-all duration-300 rounded-lg md:rounded-xl px-3 md:px-4 py-2 text-xs md:text-sm min-h-[44px] w-full bg-gray-800/50 text-gray-300 hover:bg-gray-700/50"
            >
              <Video className="mr-1 md:mr-2 h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
              Videos
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        
        {/* Sort Options */}
        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-gray-600 md:pl-6 w-full">
          <div className="flex items-center gap-2 flex-shrink-0">
            <SortAsc className="h-4 w-4 text-purple-400 flex-shrink-0" />
            <span className="text-sm font-medium text-gray-300 whitespace-nowrap">Sort by</span>
          </div>
          <Select value={sortBy} onValueChange={handleSortChange}>
            <SelectTrigger className="w-full md:w-40 rounded-lg md:rounded-xl border-gray-600 hover:border-purple-400 transition-colors min-h-[44px] bg-gray-800/50 text-gray-300">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent className="rounded-lg md:rounded-xl border-gray-600 bg-gray-800 text-gray-300 z-50">
              <SelectItem value="popular">🔥 Popular</SelectItem>
              <SelectItem value="recent">⏰ Recent</SelectItem>
              <SelectItem value="recommended">⭐ Recommended</SelectItem>
              {selectedCategory === 'videos' && (
                <>
                  <SelectItem value="duration-short">⚡ Short Videos</SelectItem>
                  <SelectItem value="duration-long">🎬 Full Videos</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
        </div>

        {/* Video Grid Section */}
        {shouldShowVideos && (
          <div className="w-full border-t border-gray-600 pt-6">
            {/* Video Section Header */}
            <div className="mb-6">
              <div className="flex items-center gap-4 mb-2">
                <h3 className="text-xl md:text-2xl font-bold text-white">
                  {selectedCategory === 'all' ? 'All Finance Videos' : 
                   selectedCategory === 'videos' ? 'Finance Videos' :
                   `${selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Videos`}
                </h3>
                {youtubeVideos.length > 0 && (
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">
                    Live Content
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4">
                <p className="text-gray-400">
                  {displayedVideos.length} video{displayedVideos.length !== 1 ? 's' : ''} found
                  {searchQuery && ` for "${searchQuery}"`}
                </p>
                {loading && (
                  <div className="flex items-center gap-2 text-purple-400">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Loading fresh content...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Video Grid */}
            {displayedVideos.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-400 text-base mb-2">
                  {loading ? 'Loading videos...' : 'No videos found'}
                </div>
                <div className="text-gray-500 text-sm">
                  {loading 
                    ? 'Fetching the latest finance content for you'
                    : searchQuery 
                      ? `Try adjusting your search query "${searchQuery}"` 
                      : 'Try selecting a different category or sorting option'
                  }
                </div>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {videosToShow.map((video, index) => (
                    <motion.div
                      key={video.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="group relative bg-gradient-to-br from-gray-800 via-gray-900 to-black rounded-lg overflow-hidden border border-gray-600/50 hover:border-purple-500/50 transition-all duration-300 cursor-pointer"
                      onClick={() => openVideo(video.url)}
                    >
                      {/* Thumbnail */}
                      <div className="relative aspect-video overflow-hidden">
                        <img
                          src={getYouTubeThumbnail(video.url)}
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            e.currentTarget.src = '/placeholder.svg';
                          }}
                        />
                        
                        {/* Play Overlay */}
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition-colors duration-300 flex items-center justify-center">
                          <div className="bg-white/20 backdrop-blur-sm rounded-full p-2 group-hover:bg-white/30 transition-colors duration-300">
                            <Play className="h-5 w-5 text-white fill-current" />
                          </div>
                        </div>

                        {/* Video Type Badge */}
                        <div className="absolute top-2 left-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            video.type === 'short' 
                              ? 'bg-red-500/80 text-white' 
                              : 'bg-blue-500/80 text-white'
                          }`}>
                            {video.type === 'short' ? 'Short' : 'Video'}
                          </span>
                        </div>

                        {/* Duration */}
                        <div className="absolute bottom-2 right-2">
                          <div className="bg-black/60 backdrop-blur-sm rounded px-2 py-1 flex items-center gap-1">
                            <Clock className="h-3 w-3 text-white" />
                            <span className="text-xs text-white">{getVideoDuration(video.type)}</span>
                          </div>
                        </div>

                        {/* Status Badges */}
                        <div className="absolute top-2 right-2 flex flex-col gap-1">
                          {video.isRecommended && (
                            <div className="bg-yellow-500/80 backdrop-blur-sm rounded px-1.5 py-0.5 flex items-center gap-1">
                              <Star className="h-2.5 w-2.5 text-white fill-current" />
                              <span className="text-xs text-white font-medium">Recommended</span>
                            </div>
                          )}
                          {video.isRecent && (
                            <div className="bg-green-500/80 backdrop-blur-sm rounded px-1.5 py-0.5 flex items-center gap-1">
                              <Calendar className="h-2.5 w-2.5 text-white" />
                              <span className="text-xs text-white font-medium">Recent</span>
                            </div>
                          )}
                          {video.isPopular && (
                            <div className="bg-orange-500/80 backdrop-blur-sm rounded px-1.5 py-0.5 flex items-center gap-1">
                              <TrendingUp className="h-2.5 w-2.5 text-white" />
                              <span className="text-xs text-white font-medium">Popular</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-3">
                        <h4 className="text-white font-medium text-sm mb-2 line-clamp-2 group-hover:text-purple-300 transition-colors duration-300">
                          {video.title}
                        </h4>
                        
                        {/* Tags */}
                        <div className="flex flex-wrap gap-1 mb-2">
                          {video.tags.slice(0, 2).map((tag, tagIndex) => (
                            <span 
                              key={tagIndex}
                              className="px-1.5 py-0.5 bg-gray-700/50 text-gray-300 text-xs rounded"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>

                        {/* Category and External Link */}
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-400 capitalize">
                            {video.category}
                          </span>
                          <ExternalLink className="h-3 w-3 text-gray-400 group-hover:text-purple-400 transition-colors duration-300" />
                        </div>
                      </div>

                      {/* Hover Gradient */}
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/0 to-pink-500/0 group-hover:from-purple-500/10 group-hover:to-pink-500/10 transition-all duration-300 pointer-events-none rounded-lg" />
                    </motion.div>
                  ))}
                </div>

                {/* Show More/Less Button */}
                {hasMoreVideos && (
                  <motion.div 
                    className="flex justify-center mt-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <button
                      onClick={() => setShowAllVideos(!showAllVideos)}
                      className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500/20 to-pink-500/20 hover:from-purple-500/30 hover:to-pink-500/30 border border-gray-600 hover:border-purple-500/50 rounded-lg transition-all duration-300 text-white font-medium"
                    >
                      {showAllVideos ? (
                        <>
                          <ChevronUp className="h-4 w-4" />
                          Show Less
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-4 w-4" />
                          Show More ({displayedVideos.length - INITIAL_VIDEO_COUNT} more)
                        </>
                      )}
                    </button>
                  </motion.div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default SmartFilters;
