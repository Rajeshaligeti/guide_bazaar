interface HostedEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  type: string;
  description: string;
  organizer: string;
  registrationUrl: string;
  createdAt: string;
  attendees: number;
  daysLeft: number;
  image: string;
  eventUrl: string;
}

class EventStorageService {
  private storageKey = 'nexus_hosted_events';

  getHostedEvents(): HostedEvent[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading hosted events:', error);
      return [];
    }
  }

  saveHostedEvent(event: Omit<HostedEvent, 'id' | 'createdAt' | 'attendees' | 'daysLeft' | 'image' | 'eventUrl'>): HostedEvent {
    const events = this.getHostedEvents();
    
    const newEvent: HostedEvent = {
      ...event,
      id: `hosted_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      attendees: Math.floor(Math.random() * 50) + 10, // Random initial attendees
      daysLeft: this.calculateDaysLeft(event.date),
      image: this.getFallbackImage(event.type),
      eventUrl: event.registrationUrl
    };
    
    events.unshift(newEvent); // Add to beginning
    
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(events));
      return newEvent;
    } catch (error) {
      console.error('Error saving hosted event:', error);
      throw new Error('Failed to save event');
    }
  }

  deleteHostedEvent(eventId: string): boolean {
    try {
      const events = this.getHostedEvents();
      const filteredEvents = events.filter(event => event.id !== eventId);
      localStorage.setItem(this.storageKey, JSON.stringify(filteredEvents));
      return true;
    } catch (error) {
      console.error('Error deleting hosted event:', error);
      return false;
    }
  }

  private calculateDaysLeft(eventDate: string): number {
    const today = new Date();
    const event = new Date(eventDate);
    const diffTime = event.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  }

  private getFallbackImage(type: string): string {
    const imageCollections: Record<string, string[]> = {
      tech: [
        "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop&auto=format",
      ],
      startup: [
        "https://images.unsplash.com/photo-1551038247-3d9af20df552?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=600&fit=crop&auto=format",
      ],
      finance: [
        "https://images.unsplash.com/photo-1494891848038-7bd202a2afeb?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=600&fit=crop&auto=format",
      ],
      hackathon: [
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?w=800&h=600&fit=crop&auto=format",
      ],
      webinar: [
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=600&fit=crop&auto=format",
        "https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?w=800&h=600&fit=crop&auto=format",
      ]
    };
    
    const typeImages = imageCollections[type] || imageCollections.tech;
    return typeImages[Math.floor(Math.random() * typeImages.length)];
  }
}

export const eventStorageService = new EventStorageService();
export type { HostedEvent };