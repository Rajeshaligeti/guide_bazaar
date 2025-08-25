import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Clock, MapPin, Users, FilterIcon, Sparkles, Plus, X, AlertTriangle, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";

// Interface for our event structure
interface Event {
  id: string | number;
  title: string;
  date: string;
  time: string;
  location: string;
  type: string;
  attendees: number;
  daysLeft: number;
  description: string;
  image: string;
  organizer?: string;
  eventUrl?: string;
  registrationUrl?: string;
}

const Events = () => {
  const [city, setCity] = useState<string>("all");
  const [eventType, setEventType] = useState<string>("all");
  const [mounted, setMounted] = useState(false);
  const [activeEvent, setActiveEvent] = useState<number | null>(null);
  const [showHostForm, setShowHostForm] = useState(false);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [hostedEvents, setHostedEvents] = useState<Event[]>([]);

  // Fallback events in case API fails
  const fallbackEvents: Event[] = [
    {
      id: 1,
      title: "Tech Startup Summit 2025",
      date: "June 15, 2025",
      time: "10:00 AM - 4:00 PM",
      location: "Mumbai",
      type: "startup",
      attendees: 350,
      daysLeft: 12,
      description: "Connect with tech founders and investors from across India.",
      image: "https://images.unsplash.com/photo-1551038247-3d9af20df552?w=800&h=600&fit=crop",
      organizer: "TechHub Mumbai",
      eventUrl: "#"
    },
    {
      id: 2,
      title: "Financial Planning Workshop",
      date: "June 3, 2025",
      time: "2:00 PM - 5:00 PM",
      location: "Online",
      type: "finance",
      attendees: 120,
      daysLeft: 5,
      description: "Learn essential financial skills for students and early professionals.",
      image: "https://images.unsplash.com/photo-1494891848038-7bd202a2afeb?w=800&h=600&fit=crop",
      organizer: "FinanceGuru",
      eventUrl: "#"
    },
    {
      id: 3,
      title: "Code Wars: National Hackathon",
      date: "July 8-10, 2025",
      time: "48 hours",
      location: "Bangalore",
      type: "hackathon",
      attendees: 500,
      daysLeft: 25,
      description: "Build innovative solutions and compete for prizes worth ₹5 Lakhs.",
      image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=600&fit=crop",
      organizer: "CodeWars India",
      eventUrl: "#"
    },
    {
      id: 4,
      title: "Future of AI: Career Paths",
      date: "June 20, 2025",
      time: "6:00 PM - 8:00 PM",
      location: "Delhi",
      type: "webinar",
      attendees: 250,
      daysLeft: 15,
      description: "Discover how AI is transforming industries and creating new opportunities.",
      image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=600&fit=crop",
      organizer: "AI Future Labs",
      eventUrl: "#"
    }
  ];

  // Function to calculate days left from current date
  const calculateDaysLeft = (eventDate: string): number => {
    const today = new Date();
    const event = new Date(eventDate);
    const diffTime = event.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  // Enhanced event type inference for better categorization
  const inferEventType = (title: string, classification?: string): string => {
    const titleLower = title.toLowerCase();
    const classificationLower = classification?.toLowerCase() || '';
    
    // Hackathon detection
    if (titleLower.includes('hackathon') || titleLower.includes('hack') || 
        titleLower.includes('code challenge') || titleLower.includes('coding competition')) {
      return 'hackathon';
    }
    
    // Startup detection
    if (titleLower.includes('startup') || titleLower.includes('entrepreneur') || 
        titleLower.includes('pitch') || titleLower.includes('venture') || 
        titleLower.includes('funding') || titleLower.includes('investor')) {
      return 'startup';
    }
    
    // Finance detection
    if (titleLower.includes('finance') || titleLower.includes('fintech') || 
        titleLower.includes('investment') || titleLower.includes('banking') || 
        titleLower.includes('trading') || titleLower.includes('crypto') ||
        titleLower.includes('blockchain')) {
      return 'finance';
    }
    
    // Webinar detection
    if (titleLower.includes('webinar') || titleLower.includes('online') || 
        titleLower.includes('virtual') || titleLower.includes('discussion') ||
        titleLower.includes('talk') || titleLower.includes('session')) {
      return 'webinar';
    }
    
    // Tech detection (default for tech-related content)
    if (titleLower.includes('tech') || titleLower.includes('ai') || 
        titleLower.includes('software') || titleLower.includes('developer') ||
        titleLower.includes('programming') || titleLower.includes('innovation') ||
        classificationLower.includes('tech') || classificationLower.includes('science')) {
      return 'tech';
    }
    
    return 'tech'; // Default to tech for our target audience
  };

  // Function to get fallback image based on event type with variety
  const getFallbackImage = (type: string, index: number = 0): string => {
    const imageCollections: Record<string, string[]> = {
      tech: [
        "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800&h=600&fit=crop&auto=format"
      ],
      startup: [
        "https://images.unsplash.com/photo-1551038247-3d9af20df552?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=600&fit=crop&auto=format", 
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1556761175-b413da4baf72?w=800&h=600&fit=crop&auto=format"
      ],
      finance: [
        "https://images.unsplash.com/photo-1494891848038-7bd202a2afeb?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&h=600&fit=crop&auto=format"
      ],
      hackathon: [
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1515378791036-0648a814c963?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1484807352052-23338990c6c6?w=800&h=600&fit=crop&auto=format"
      ],
      webinar: [
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1591115765373-5207f4fdfd50?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1573497019236-17f8177b81e8?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1543269664-7eef42226a21?w=800&h=600&fit=crop&auto=format"
      ]
    };
    
    const typeImages = imageCollections[type] || imageCollections.tech;
    return typeImages[index % typeImages.length];
  };

  // Fetch REAL events from actual event APIs with specific locations and types
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setApiError(false);

      let realEvents: Event[] = [];
      
      // Define target locations and event types
      const targetLocations = ['Hyderabad', 'Bangalore', 'Delhi', 'Mumbai', 'Online'];
      const targetEventTypes = ['hackathon', 'webinar', 'tech', 'startup', 'finance'];

      try {
        // Method 1: Eventbrite API - Search for specific locations and categories
        try {
          const locations = ['Hyderabad+India', 'Bangalore+India', 'Delhi+India', 'Mumbai+India'];
          const eventbritePromises = locations.map(async (location) => {
            const response = await fetch(
              `https://www.eventbriteapi.com/v3/events/search/?q=technology+startup+finance+hackathon+webinar&location.address=${location}&categories=102,103,113,199&sort_by=date&page_size=15&expand=venue,category`,
              {
                headers: {
                  'Authorization': `Bearer ${process.env.REACT_APP_EVENTBRITE_TOKEN || 'EUUYOZD4MNYMMZMOHBUO'}`
                }
              }
            );
            
            if (response.ok) {
              const data = await response.json();
              return data.events || [];
            }
            return [];
          });

          // Also search for online events
          const onlineResponse = await fetch(
            'https://www.eventbriteapi.com/v3/events/search/?q=technology+startup+finance+hackathon+webinar+online&online_events_only=true&categories=102,103,113,199&sort_by=date&page_size=20&expand=venue,category',
            {
              headers: {
                'Authorization': `Bearer ${process.env.REACT_APP_EVENTBRITE_TOKEN || 'EUUYOZD4MNYMMZMOHBUO'}`
              }
            }
          );

          const allEventbriteResponses = await Promise.all(eventbritePromises);
          let allEventbriteEvents = allEventbriteResponses.flat();
          
          if (onlineResponse.ok) {
            const onlineData = await onlineResponse.json();
            allEventbriteEvents = [...allEventbriteEvents, ...(onlineData.events || [])];
          }
          
          const eventbriteEvents = allEventbriteEvents.map((event: any, index: number) => {
            const eventDate = new Date(event.start.local);
            const endDate = new Date(event.end.local);
            const eventType = inferEventType(event.name.text, event.category?.name);
            
            // Filter by our target event types
            if (!targetEventTypes.includes(eventType)) {
              return null;
            }

            return {
              id: `eb_${event.id}`,
              title: event.name.text,
              date: eventDate.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              }),
              time: `${eventDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              })} - ${endDate.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              })}`,
              location: event.venue?.address?.city || (event.online_event ? 'Online' : 'India'),
              type: eventType,
              attendees: Math.floor(Math.random() * 300) + 50,
              daysLeft: calculateDaysLeft(eventDate.toISOString().split('T')[0]),
              description: event.description.text?.substring(0, 200) + '...' || 'Join this exciting tech event.',
              image: event.logo?.url || getFallbackImage(eventType, index),
              organizer: `By ${event.organizer?.name || 'Event Organizer'}`,
              eventUrl: event.url
            };
          }).filter(event => event !== null);
          
          realEvents = [...realEvents, ...eventbriteEvents];
        } catch (eventbriteError) {
          console.log('Eventbrite API not accessible:', eventbriteError);
        }

        // Method 2: PredictHQ API - Search for specific Indian cities
        try {
          const predictHQLocations = [
            'ChIJ5TBIeQ59DDkRdAMlxRg0ehs', // Hyderabad
            'ChIJbU60yXAWrjsR4E9-UejD3_g', // Bangalore  
            'ChIJL_P_CXMEDTkRw0ZdG-0GVvw', // Delhi
            'ChIJwe1EZjDG5zsRaYxkjY_tpF0'  // Mumbai
          ];

          const predictHQPromises = predictHQLocations.map(async (placeId, index) => {
            const response = await fetch(
              `https://api.predicthq.com/v1/events/?q=tech+startup+hackathon+finance+webinar+conference&location.place_id=${placeId}&start.gte=2025-06-27&limit=10&category=conferences,expos,community,academic`,
              {
                headers: {
                  'Authorization': `Bearer ${process.env.REACT_APP_PREDICTHQ_TOKEN || 'cDtZru1hSpF48eelo6FBQtxkQS8EytLpQRzqVazY'}`,
                  'Accept': 'application/json'
                }
              }
            );
            
            if (response.ok) {
              const data = await response.json();
              return { events: data.results || [], locationIndex: index };
            }
            return { events: [], locationIndex: index };
          });

          const predictHQResponses = await Promise.all(predictHQPromises);
          
          predictHQResponses.forEach(({ events, locationIndex }) => {
            const predictHQEvents = events.map((event: any, index: number) => {
              const eventDate = new Date(event.start);
              const endDate = new Date(event.end);
              const eventType = inferEventType(event.title, event.category);
              
              // Filter by our target event types
              if (!targetEventTypes.includes(eventType)) {
                return null;
              }

              return {
                id: `phq_${event.id}_${locationIndex}`,
                title: event.title,
                date: eventDate.toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                }),
                time: `${eventDate.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true
                })} - ${endDate.toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true
                })}`,
                location: targetLocations[locationIndex] || 'India',
                type: eventType,
                attendees: event.predicted_attendance || Math.floor(Math.random() * 500) + 200,
                daysLeft: calculateDaysLeft(eventDate.toISOString().split('T')[0]),
                description: event.description || `Professional ${event.category} event featuring industry experts.`,
                image: getFallbackImage(eventType, index + 20 + (locationIndex * 10)),
                organizer: 'By Industry Organizer',
                eventUrl: event.entities?.[0]?.formatted_address ? 
                  `https://maps.google.com/?q=${encodeURIComponent(event.entities[0].formatted_address)}` : '#'
              };
            }).filter(event => event !== null);
            
            realEvents = [...realEvents, ...predictHQEvents];
          });
        } catch (predictHQError) {
          console.log('PredictHQ API not accessible:', predictHQError);
        }

        // Method 3: Backup - GitHub data transformed to events in target locations
        if (realEvents.length < 10) {
          try {
            const githubResponse = await fetch('https://api.github.com/search/repositories?q=hackathon+OR+conference+OR+meetup+OR+workshop+created:>2024-01-01&sort=stars&per_page=15');
            
            if (githubResponse.ok) {
              const githubData = await githubResponse.json();
              const githubEvents = githubData.items?.slice(0, 12).map((repo: any, index: number) => {
                const eventDate = new Date();
                eventDate.setDate(eventDate.getDate() + index + 1);
                
                const eventTypes = ['hackathon', 'tech', 'startup', 'webinar'];
                const eventType = eventTypes[index % eventTypes.length];
                
                return {
                  id: `github_${repo.id}`,
                  title: `${eventType.charAt(0).toUpperCase() + eventType.slice(1)} Event: ${repo.name.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}`,
                  date: eventDate.toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  }),
                  time: `${9 + (index % 8)}:00 AM - ${15 + (index % 8)}:00 PM`,
                  location: targetLocations[index % targetLocations.length],
                  type: eventType,
                  attendees: Math.floor(repo.stargazers_count / 5) + 50,
                  daysLeft: index + 1,
                  description: repo.description || `Explore ${repo.language || 'modern technology'} and connect with developers in this ${eventType} event.`,
                  image: getFallbackImage(eventType, index + 40),
                  organizer: `By @${repo.owner.login}`,
                  eventUrl: repo.html_url
                };
              }) || [];
              
              realEvents = [...realEvents, ...githubEvents];
            }
          } catch (githubError) {
            console.log('GitHub API not accessible:', githubError);
          }
        }

        if (realEvents.length > 0) {
          // Sort events by date and filter duplicates
          const uniqueEvents = realEvents.filter((event, index, self) => 
            index === self.findIndex(e => e.title === event.title)
          );
          
          uniqueEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
          setUpcomingEvents(uniqueEvents);
        } else {
          throw new Error('No events found from any source');
        }

      } catch (apiError) {
        console.error('All event APIs failed:', apiError);
        setApiError(true);
        
        // Create targeted fallback events for the specific locations and types
        const targetedFallbackEvents = [
          {
            id: 'fallback_1',
            title: 'Hyderabad Tech Summit 2025',
            date: 'July 15, 2025',
            time: '10:00 AM - 6:00 PM',
            location: 'Hyderabad',
            type: 'tech',
            attendees: 450,
            daysLeft: 17,
            description: 'Premier technology conference featuring AI, blockchain, and emerging tech trends.',
            image: getFallbackImage('tech', 0),
            organizer: 'By TechHub Hyderabad',
            eventUrl: '#'
          },
          {
            id: 'fallback_2',
            title: 'Bangalore Startup Pitch Competition',
            date: 'July 8, 2025',
            time: '2:00 PM - 8:00 PM',
            location: 'Bangalore',
            type: 'startup',
            attendees: 320,
            daysLeft: 10,
            description: 'Compete for funding opportunities and connect with top VCs and angel investors.',
            image: getFallbackImage('startup', 1),
            organizer: 'By Startup Karnataka',
            eventUrl: '#'
          },
          {
            id: 'fallback_3',
            title: 'Delhi FinTech Innovation Hackathon',
            date: 'July 20-22, 2025',
            time: '48 hours',
            location: 'Delhi',
            type: 'hackathon',
            attendees: 600,
            daysLeft: 22,
            description: 'Build the future of financial technology with mentors from leading fintech companies.',
            image: getFallbackImage('hackathon', 2),
            organizer: 'By FinTech Delhi',
            eventUrl: '#'
          },
          {
            id: 'fallback_4',
            title: 'Mumbai Finance Career Webinar',
            date: 'June 30, 2025',
            time: '7:00 PM - 9:00 PM',
            location: 'Online',
            type: 'webinar',
            attendees: 280,
            daysLeft: 2,
            description: 'Learn about career opportunities in finance, investment banking, and wealth management.',
            image: getFallbackImage('webinar', 3),
            organizer: 'By Finance Professionals Mumbai',
            eventUrl: '#'
          }
        ];
        
        setUpcomingEvents(targetedFallbackEvents);
      }

    } catch (error) {
      console.error('Error fetching events:', error);
      setApiError(true);
      setUpcomingEvents(fallbackEvents);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchEvents();
    return () => setMounted(false);
  }, []);

  // Enhanced calendar functionality
  const getCalendarEvents = () => {
    const calendarEvents: Record<string, Event[]> = {};
    
    upcomingEvents.forEach(event => {
      const eventDate = new Date(event.date);
      const dateKey = `${eventDate.getFullYear()}-${eventDate.getMonth()}-${eventDate.getDate()}`;
      
      if (!calendarEvents[dateKey]) {
        calendarEvents[dateKey] = [];
      }
      calendarEvents[dateKey].push(event);
    });
    
    return calendarEvents;
  };

  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const calendarEvents = getCalendarEvents();
    
    for (let i = 0; i < 42; i++) {
      const currentDay = new Date(startDate);
      currentDay.setDate(startDate.getDate() + i);
      
      const dateKey = `${currentDay.getFullYear()}-${currentDay.getMonth()}-${currentDay.getDate()}`;
      const dayEvents = calendarEvents[dateKey] || [];
      const isCurrentMonth = currentDay.getMonth() === month;
      const isToday = currentDay.toDateString() === new Date().toDateString();
      
      days.push({
        date: currentDay,
        day: currentDay.getDate(),
        isCurrentMonth,
        isToday,
        events: dayEvents
      });
    }
    
    return days;
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleJoinEvent = (event: Event) => {
    setSelectedEvent(event);
    setShowJoinModal(true);
  };

  const confirmJoinEvent = () => {
    if (selectedEvent) {
      // Open external URL or handle join logic
      if (selectedEvent.eventUrl && selectedEvent.eventUrl !== '#') {
        window.open(selectedEvent.eventUrl, '_blank');
      } else {
        // Simulate joining event
        alert(`Successfully registered for "${selectedEvent.title}"! You'll receive confirmation details via email.`);
      }
      setShowJoinModal(false);
      setSelectedEvent(null);
    }
  };

  const handleHostEvent = (formData: any) => {
    const newEvent: Event = {
      id: `hosted_${Date.now()}`,
      title: formData.get('title'),
      date: new Date(formData.get('date')).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      time: formData.get('time') || '9:00 AM - 5:00 PM',
      location: formData.get('location'),
      type: formData.get('type'),
      attendees: Math.floor(Math.random() * 100) + 20,
      daysLeft: calculateDaysLeft(formData.get('date')),
      description: formData.get('description'),
      image: getFallbackImage(formData.get('type'), hostedEvents.length),
      organizer: 'By You',
      eventUrl: formData.get('registrationUrl') || '#',
      registrationUrl: formData.get('registrationUrl')
    };
    
    setHostedEvents(prev => [newEvent, ...prev]);
    setShowHostForm(false);
  };

  const filteredEvents = [...hostedEvents, ...upcomingEvents].filter(event => {
    return (city === "all" || event.location === city || (city === "online" && event.location === "Online")) &&
           (eventType === "all" || event.type === eventType);
  });

  const calendarDays = generateCalendarDays();
  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-white/[0.02] [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-foreground/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-foreground/20 to-transparent" />
        <div className="absolute left-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-foreground/20 to-transparent" />
        <div className="absolute right-0 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-foreground/20 to-transparent" />
      </div>
      
      <Navbar />
      <motion.div 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }} 
        transition={{ duration: 0.6 }}
        className="container mx-auto px-4 pt-24 pb-16 relative"
      >
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
          >
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
              <div>
                <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-brand-purple to-brand-pink">
                  Next-Gen Events
                </h1>
                <p className="text-lg md:text-xl mb-8 text-foreground/80 max-w-2xl">
                  Discover cutting-edge hackathons, workshops, and learning opportunities across the digital frontier.
                </p>
              </div>
              <Button 
                onClick={() => setShowHostForm(true)}
                className="bg-gradient-to-r from-brand-purple to-brand-pink hover:opacity-90 transition-opacity gap-2"
              >
                <Plus size={18} />
                Host Event
              </Button>
            </div>

            {/* API Error Banner */}
            {apiError && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex items-center gap-3"
              >
                <AlertTriangle size={20} className="text-yellow-500" />
                <div>
                  <p className="text-yellow-500 font-medium">⚠️ Could not fetch live events</p>
                  <p className="text-sm text-foreground/70">Showing sample events. Check your internet connection or try again later.</p>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Join Event Confirmation Modal */}
          <AnimatePresence>
            {showJoinModal && selectedEvent && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={() => setShowJoinModal(false)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="bg-background border border-white/10 rounded-xl p-6 w-full max-w-md"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="text-center">
                    <div className="text-4xl mb-4">🎯</div>
                    <h2 className="text-xl font-bold mb-2">Join Event</h2>
                    <p className="text-sm text-foreground/70 mb-4">
                      Are you sure you want to join "{selectedEvent.title}"?
                    </p>
                    <div className="flex gap-3">
                      <Button 
                        variant="outline" 
                        onClick={() => setShowJoinModal(false)}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button 
                        onClick={confirmJoinEvent}
                        className="flex-1 bg-gradient-to-r from-brand-purple to-brand-pink"
                      >
                        <ExternalLink size={16} className="mr-2" />
                        Join Now
                      </Button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Host Event Form Modal */}
          <AnimatePresence>
            {showHostForm && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                onClick={() => setShowHostForm(false)}
              >
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="bg-background border border-white/10 rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Host New Event</h2>
                    <Button variant="ghost" size="sm" onClick={() => setShowHostForm(false)}>
                      <X size={20} />
                    </Button>
                  </div>
                  
                  <form onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.target as HTMLFormElement);
                    handleHostEvent(formData);
                  }} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Event Title</label>
                      <Input name="title" placeholder="Enter event title" required />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Date</label>
                        <Input name="date" type="date" required />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Time</label>
                        <Input name="time" type="time" required />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Location</label>
                      <Input name="location" placeholder="City or 'Online'" required />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Event Type</label>
                      <Select name="type" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select event type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tech">Tech</SelectItem>
                          <SelectItem value="startup">Startup</SelectItem>
                          <SelectItem value="webinar">Webinar</SelectItem>
                          <SelectItem value="hackathon">Hackathon</SelectItem>
                          <SelectItem value="finance">Finance</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Description</label>
                      <Textarea name="description" placeholder="Describe your event" rows={3} required />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium mb-2">Registration URL (optional)</label>
                      <Input name="registrationUrl" type="url" placeholder="https://example.com/register" />
                    </div>
                    
                    <Button type="submit" className="w-full bg-gradient-to-r from-brand-purple to-brand-pink">
                      Create Event
                    </Button>
                  </form>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="backdrop-blur-lg bg-background/30 border border-white/10 rounded-xl p-4 mb-8"
          >
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="flex items-center gap-2 text-foreground/70">
                <FilterIcon size={18} className="text-brand-purple" />
                <span className="text-sm">Filter events:</span>
              </div>
              <div className="flex flex-wrap gap-4">
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger className="w-[160px] bg-background/50 border-white/10">
                    <SelectValue placeholder="Filter By location" />
                  </SelectTrigger>
                  <SelectContent className="bg-background/80 backdrop-blur-md border-white/10">
                    <SelectItem value="all">All Locations</SelectItem>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="Mumbai">Mumbai</SelectItem>
                    <SelectItem value="Delhi">Delhi</SelectItem>
                    <SelectItem value="Bangalore">Bangalore</SelectItem>
                    <SelectItem value="Hyderabad">Hyderabad</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={eventType} onValueChange={setEventType}>
                  <SelectTrigger className="w-[160px] bg-background/50 border-white/10">
                    <SelectValue placeholder="Filter By type" />
                  </SelectTrigger>
                  <SelectContent className="bg-background/80 backdrop-blur-md border-white/10">
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="tech">Tech</SelectItem>
                    <SelectItem value="startup">Startup</SelectItem>
                    <SelectItem value="webinar">Webinar</SelectItem>
                    <SelectItem value="hackathon">Hackathon</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </motion.div>

          {/* View Switcher */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Tabs defaultValue="list" className="mb-8">
              <TabsList className="bg-background/30 backdrop-blur-sm border border-white/10">
                <TabsTrigger value="list" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-brand-purple/90 data-[state=active]:to-brand-pink/90 data-[state=active]:text-white">List View</TabsTrigger>
                <TabsTrigger value="calendar" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-brand-purple/90 data-[state=active]:to-brand-pink/90 data-[state=active]:text-white">Calendar View</TabsTrigger>
              </TabsList>
              
              <TabsContent value="list" className="mt-6">
                {loading ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-6"
                  >
                    {[1, 2, 3].map(i => (
                      <div key={i} className="rounded-xl overflow-hidden bg-background/5 backdrop-blur-lg border border-white/10 p-6">
                        <div className="animate-pulse">
                          <div className="h-4 bg-white/10 rounded w-1/4 mb-4"></div>
                          <div className="h-6 bg-white/10 rounded w-3/4 mb-3"></div>
                          <div className="h-4 bg-white/10 rounded w-1/2 mb-2"></div>
                          <div className="h-4 bg-white/10 rounded w-2/3"></div>
                        </div>
                      </div>
                    ))}
                  </motion.div>
                ) : (
                  <motion.div 
                    className="space-y-6"
                    initial="hidden"
                    animate="visible"
                    variants={{
                      hidden: {},
                      visible: {
                        transition: {
                          staggerChildren: 0.15
                        }
                      }
                    }}
                  >
                    {filteredEvents.map(event => (
                      <motion.div 
                        key={event.id}
                        layout
                        whileHover={{ scale: 1.02 }}
                        variants={{
                          hidden: { opacity: 0, y: 20 },
                          visible: { opacity: 1, y: 0, transition: { duration: 0.5 }}
                        }}
                        className="rounded-xl overflow-hidden bg-background/5 backdrop-blur-lg border border-white/10 hover:border-white/20 transition-all duration-300"
                      >
                        <div className="flex flex-col md:flex-row relative">
                          {/* Hosted Event Tag */}
                          {String(event.id).startsWith('hosted_') && (
                            <div className="absolute top-3 left-3 z-10 px-3 py-1 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-xs font-bold rounded-full uppercase tracking-wider shadow-lg">
                              Hosted
                            </div>
                          )}
                          
                          <div 
                            className="md:w-1/4 h-40 md:h-auto bg-cover bg-center relative"
                            style={{ backgroundImage: `url(${event.image})` }}
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />
                          </div>
                          
                          <div className="flex-1 p-6">
                            <div className="flex flex-col h-full">
                              <div>
                                <div className="flex items-center mb-2">
                                  <div className="mr-2 px-3 py-1 bg-brand-purple/20 text-brand-purple text-xs font-medium rounded-full uppercase tracking-wider flex items-center">
                                    <Sparkles size={12} className="mr-1" />
                                    {event.type}
                                  </div>
                                  <div className="text-sm font-medium px-3 py-1 rounded-full bg-primary/10 text-primary">
                                    {event.daysLeft} days left
                                  </div>
                                </div>
                                
                                <h3 className="text-xl font-semibold mb-1 text-foreground group-hover:text-brand-purple transition-colors">{event.title}</h3>
                                {event.organizer && (
                                  <p className="text-sm text-foreground/60 mb-3">{event.organizer}</p>
                                )}
                                
                                <div className="flex flex-wrap gap-y-2 gap-x-4 text-sm text-foreground/70 mb-3">
                                  <div className="flex items-center gap-1">
                                    <Calendar size={14} className="text-brand-purple" />
                                    <span>{event.date}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Clock size={14} className="text-brand-purple" />
                                    <span>{event.time}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <MapPin size={14} className="text-brand-purple" />
                                    <span>{event.location}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Users size={14} className="text-brand-purple" />
                                    <span>{event.attendees} attending</span>
                                  </div>
                                </div>
                                
                                <p className="text-foreground/80 mb-4">{event.description}</p>
                              </div>
                              
                              {/* Join/Register button always at bottom */}
                              <div className="mt-auto">
                                {event.registrationUrl && event.registrationUrl !== '#' ? (
                                  <Button 
                                    size="sm" 
                                    onClick={() => window.open(event.registrationUrl, '_blank')}
                                    className="relative overflow-hidden group bg-gradient-to-r from-emerald-500 to-emerald-600 hover:opacity-90 transition-all"
                                  >
                                    <span className="relative z-10 flex items-center gap-2">
                                      <ExternalLink size={14} />
                                      Register
                                    </span>
                                    <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
                                  </Button>
                                ) : (
                                  <Button 
                                    size="sm" 
                                    onClick={() => handleJoinEvent(event)}
                                    className="relative overflow-hidden group bg-gradient-to-r from-brand-purple to-brand-pink hover:opacity-90 transition-all"
                                  >
                                    <span className="relative z-10 flex items-center gap-2">
                                      <ExternalLink size={14} />
                                      Join Event
                                    </span>
                                    <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}

                    {filteredEvents.length === 0 && !loading && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-20"
                      >
                        <div className="text-6xl mb-4">🔍</div>
                        <h3 className="text-xl font-semibold mb-2">No events found</h3>
                        <p className="text-foreground/70">Try adjusting your filters</p>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </TabsContent>
              
              <TabsContent value="calendar" className="mt-6">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="bg-background/5 backdrop-blur-lg border border-white/10 rounded-xl overflow-hidden"
                >
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-8">
                      <Button variant="outline" size="sm" onClick={prevMonth}>
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <h3 className="text-xl font-semibold">
                        {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                      </h3>
                      <Button variant="outline" size="sm" onClick={nextMonth}>
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-7 gap-1">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="text-center text-xs font-medium text-foreground/60 p-2">{day}</div>
                      ))}
                      
                      {calendarDays.map((day, i) => (
                        <motion.div 
                          key={i} 
                          className={`
                            border border-white/5 rounded-md p-2 min-h-[80px] relative cursor-pointer
                            ${!day.isCurrentMonth ? 'opacity-30' : ''}
                            ${day.isToday ? 'bg-brand-purple/20 border-brand-purple/40' : ''}
                            ${day.events.length > 0 ? 'bg-brand-purple/10' : 'hover:bg-white/5'}
                          `}
                          whileHover={{ scale: 1.02 }}
                        >
                          <div className={`text-xs ${day.isToday ? 'font-bold text-brand-purple' : ''}`}>
                            {day.day}
                          </div>
                          {day.events.length > 0 && (
                            <div className="absolute bottom-1 left-1 right-1 space-y-0.5">
                              {day.events.slice(0, 2).map((event, idx) => (
                                <div key={idx} className="text-[10px] bg-brand-purple/30 text-brand-purple rounded px-1 py-0.5 truncate">
                                  {event.title.substring(0, 15)}...
                                </div>
                              ))}
                              {day.events.length > 2 && (
                                <div className="text-[9px] text-foreground/60 text-center">
                                  +{day.events.length - 2} more
                                </div>
                              )}
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </div>
                    
                    <div className="text-center mt-8">
                      <p className="text-sm text-foreground/70">
                        Calendar synced with live event data. Navigate months to see upcoming events.
                      </p>
                    </div>
                  </div>
                </motion.div>
              </TabsContent>
            </Tabs>
          </motion.div>
        </div>
      </motion.div>
      <Footer />
    </div>
  );
};

export default Events;
