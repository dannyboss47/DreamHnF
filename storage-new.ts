import {
  users,
  listings,
  bookings,
  reviews,
  messages,
  resourceProviders,
  type User,
  type InsertUser,
  type Listing,
  type InsertListing,
  type Booking,
  type InsertBooking,
  type Review,
  type InsertReview,
  type Message,
  type InsertMessage,
  type ResourceProvider,
  type InsertResourceProvider,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserBySocialId(provider: 'google' | 'facebook' | 'instagram', socialId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;

  // Listing methods
  getListing(id: number): Promise<Listing | undefined>;
  getListings(filters?: {
    category?: string;
    location?: string;
    state?: string;
    minPrice?: number;
    maxPrice?: number;
    featured?: boolean;
  }): Promise<Listing[]>;
  getListingsByHost(hostId: number): Promise<Listing[]>;
  createListing(listing: InsertListing): Promise<Listing>;
  updateListing(id: number, updates: Partial<Listing>): Promise<Listing | undefined>;
  deleteListing(id: number): Promise<boolean>;

  // Booking methods
  getBooking(id: number): Promise<Booking | undefined>;
  getBookingsByGuest(guestId: number): Promise<Booking[]>;
  getBookingsByHost(hostId: number): Promise<Booking[]>;
  getBookingsByListing(listingId: number): Promise<Booking[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBooking(id: number, updates: Partial<Booking>): Promise<Booking | undefined>;

  // Review methods
  getReview(id: number): Promise<Review | undefined>;
  getReviewsByListing(listingId: number): Promise<Review[]>;
  getReviewsByUser(userId: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;

  // Message methods
  getMessage(id: number): Promise<Message | undefined>;
  getMessagesBetweenUsers(userId1: number, userId2: number): Promise<Message[]>;
  getConversations(userId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(id: number): Promise<boolean>;

  // Resource Provider methods
  getResourceProvider(id: number): Promise<ResourceProvider | undefined>;
  getResourceProviders(filters?: {
    category?: string;
    location?: string;
    state?: string;
    featured?: boolean;
  }): Promise<ResourceProvider[]>;
  getResourceProvidersByOwner(ownerId: number): Promise<ResourceProvider[]>;
  createResourceProvider(provider: InsertResourceProvider): Promise<ResourceProvider>;
  updateResourceProvider(id: number, updates: Partial<ResourceProvider>): Promise<ResourceProvider | undefined>;
  deleteResourceProvider(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private listings: Map<number, Listing>;
  private bookings: Map<number, Booking>;
  private reviews: Map<number, Review>;
  private messages: Map<number, Message>;
  private resourceProviders: Map<number, ResourceProvider>;

  private currentUserId: number;
  private currentListingId: number;
  private currentBookingId: number;
  private currentReviewId: number;
  private currentMessageId: number;
  private currentResourceProviderId: number;

  constructor() {
    this.users = new Map();
    this.listings = new Map();
    this.bookings = new Map();
    this.reviews = new Map();
    this.messages = new Map();
    this.resourceProviders = new Map();
    
    this.currentUserId = 0;
    this.currentListingId = 0;
    this.currentBookingId = 0;
    this.currentReviewId = 0;
    this.currentMessageId = 0;
    this.currentResourceProviderId = 0;
    
    this.seedData();
  }

  private seedData() {
    // Add sample users
    this.users.set(1, {
      id: 1,
      rating: "4.9",
      reviewCount: 127,
      email: "hunter.smith@example.com",
      username: "hunterpro",
      firstName: "Hunter",
      lastName: "Smith",
      password: "hashedpassword123",
      phone: "(555) 123-4567",
      bio: "Professional hunting guide with 15+ years experience in Texas Hill Country.",
      isHost: true,
      profileImage: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
      createdAt: new Date(),
      facebookId: null,
      googleId: null,
      instagramId: null,
    });

    this.users.set(2, {
      id: 2,
      rating: "4.7",
      reviewCount: 89,
      email: "fisher.johnson@example.com",
      username: "fishmaster",
      firstName: "Fisher",
      lastName: "Johnson",
      password: "hashedpassword456",
      phone: "(555) 987-6543",
      bio: "Expert fishing guide specializing in freshwater and saltwater adventures.",
      isHost: true,
      profileImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face",
      createdAt: new Date(),
      facebookId: null,
      googleId: null,
      instagramId: null,
    });

    this.users.set(3, {
      id: 3,
      rating: "4.6",
      reviewCount: 45,
      email: "outdoors.wilson@example.com",
      username: "outdoorsman",
      firstName: "Outdoor",
      lastName: "Wilson",
      password: "hashedpassword789",
      phone: "(555) 456-7890",
      bio: "Outdoor enthusiast offering diverse hunting and fishing experiences.",
      isHost: true,
      profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
      createdAt: new Date(),
      facebookId: null,
      googleId: null,
      instagramId: null,
    });

    // Add sample listings with proper categories matching navigation system
    this.listings.set(1, {
      id: 1,
      hostId: 1,
      title: "Trophy Whitetail Hunt - Premium Texas Ranch",
      description: "Experience world-class whitetail hunting on our 8,000-acre high-fenced ranch in South Texas. Trophy bucks scoring 140-180+ inches, luxury lodge accommodations, and professional guides with decades of experience.",
      category: "hunting",
      location: "Uvalde County, Texas",
      state: "TX",
      latitude: "29.2096",
      longitude: "-99.7865",
      pricePerDay: "750.00",
      pricingModel: "per_guest",
      maxGuests: 6,
      images: [
        "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1582045350885-8ba7f2b8b90a?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop"
      ],
      amenities: ["Luxury lodge", "Professional guides", "All meals included", "Trophy scoring", "Field dressing", "Taxidermy contacts"],
      rules: ["Valid Texas hunting license required", "Mandatory safety briefing", "No alcohol during active hunts", "Hunter orange required"],
      availableGame: ["Whitetail Deer", "Axis Deer", "Wild Hog"],
      hostOptions: ["Rifle rental available", "Premium ammunition", "Heated blinds", "Transportation to stands"],
      addOns: ['{"name":"Rifle Rental Package","price":125}', '{"name":"Taxidermy Services","price":450}', '{"name":"Professional Trophy Photos","price":175}', '{"name":"Meat Processing","price":125}'],
      customizableOptions: ['{"name":"Extended 3-Day Hunt","price":400}', '{"name":"Premium Stand Locations","price":100}', '{"name":"Exclusive Guide Service","price":200}'],
      timeSlots: ["5:00 AM - 11:00 AM", "3:00 PM - 7:00 PM"],
      blockedDates: ["2024-12-25", "2025-01-01"],
      seasonalAvailability: '{"spring":{"available":false,"notes":"Closed season"},"summer":{"available":false,"notes":"Closed season"},"fall":{"available":true,"notes":"Peak rut season - best hunting"},"winter":{"available":true,"notes":"Excellent hunting conditions"}}',
      isActive: true,
      featured: true,
      rating: "4.9",
      reviewCount: 67,
      createdAt: new Date(),
    });

    this.listings.set(2, {
      id: 2,
      hostId: 2,
      title: "Legendary Bass Fishing - Lake Fork Trophy Experience",
      description: "Fish the legendary waters of Lake Fork, Texas with a professional tournament angler. Target giant largemouth bass in the lake known for producing more 10+ pound bass than anywhere else in Texas.",
      category: "fishing",
      location: "Lake Fork, Texas",
      state: "TX",
      latitude: "32.6998",
      longitude: "-95.4739",
      pricePerDay: "485.00",
      pricingModel: "flat_rate",
      maxGuests: 3,
      images: [
        "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1445264157299-ba6c9297a4c0?w=800&h=600&fit=crop"
      ],
      amenities: ["Professional tournament angler guide", "Fully rigged bass boat", "Top-tier electronics", "Premium tackle", "Shore lunch included"],
      rules: ["Valid Texas fishing license required", "Catch and release for trophy bass encouraged", "No live bait in tournaments"],
      availableGame: ["Largemouth Bass", "Spotted Bass", "White Bass", "Catfish"],
      hostOptions: ["All equipment provided", "Live bait available", "Fish cleaning service", "Ice and coolers"],
      addOns: ['{"name":"Trophy Bass Mount","price":350}', '{"name":"Full Day Extension","price":250}', '{"name":"Professional Fishing Photos","price":125}', '{"name":"Tournament Entry","price":200}'],
      customizableOptions: ['{"name":"Fishing License","price":30}', '{"name":"Premium Tackle Upgrade","price":65}', '{"name":"Lunch Catering","price":45}'],
      timeSlots: ["6:00 AM - 2:00 PM", "7:00 AM - 3:00 PM", "6:00 AM - 6:00 PM"],
      blockedDates: ["2024-11-28", "2024-12-25"],
      seasonalAvailability: '{"spring":{"available":true,"notes":"Pre-spawn and spawn - trophy season"},"summer":{"available":true,"notes":"Early morning topwater action"},"fall":{"available":true,"notes":"Excellent fall feeding patterns"},"winter":{"available":true,"notes":"Slower but productive deep water fishing"}}',
      isActive: true,
      featured: true,
      rating: "4.8",
      reviewCount: 43,
      createdAt: new Date(),
    });

    this.listings.set(3, {
      id: 3,
      hostId: 3,
      title: "Premium Duck Hunting - Flooded Timber Paradise",
      description: "Hunt mallards, wood ducks, and pintails in authentic flooded timber with heated blinds and professional calling. Located in the heart of the Mississippi Flyway with expert local guides.",
      category: "bird-hunting",
      location: "Stuttgart, Arkansas",
      state: "AR",
      latitude: "34.4995",
      longitude: "-91.5529",
      pricePerDay: "425.00",
      pricingModel: "per_guest",
      maxGuests: 4,
      images: [
        "https://images.unsplash.com/photo-1605538883669-825200433431?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1574313734857-5a0c7b24f8eb?w=800&h=600&fit=crop"
      ],
      amenities: ["Heated pit blinds", "Professional guide and calling", "Trained retriever dogs", "Large decoy spreads", "Hot breakfast included"],
      rules: ["Valid Arkansas hunting license required", "Federal duck stamp required", "Steel shot only", "Hunter orange cap required"],
      availableGame: ["Mallard", "Wood Duck", "Pintail", "Gadwall", "Teal"],
      hostOptions: ["Shotgun rental available", "Premium steel shot", "Waders provided", "Decoy setup and breakdown"],
      addOns: ['{"name":"Shotgun Rental","price":75}', '{"name":"Premium Ammunition","price":45}', '{"name":"Taxidermy Service","price":200}', '{"name":"Duck Processing","price":85}'],
      customizableOptions: ['{"name":"Hunting License & Stamps","price":75}', '{"name":"Extended Morning Hunt","price":150}', '{"name":"Afternoon Hunt Add-on","price":200}'],
      timeSlots: ["5:30 AM - 11:30 AM", "1:00 PM - 5:00 PM"],
      blockedDates: ["2024-12-25", "2025-01-01"],
      seasonalAvailability: '{"spring":{"available":false,"notes":"Closed season"},"summer":{"available":false,"notes":"Closed season"},"fall":{"available":true,"notes":"Early season - local birds"},"winter":{"available":true,"notes":"Peak migration - best hunting"}}',
      isActive: true,
      featured: true,
      rating: "4.9",
      reviewCount: 52,
      createdAt: new Date(),
    });

    this.listings.set(4, {
      id: 4,
      hostId: 1,
      title: "Night Predator Hunt - Thermal and Calling Experience",
      description: "Elite predator hunting targeting coyotes and bobcats using thermal imaging and professional calling techniques. Hunt our 5,000-acre ranch with experienced guides who know predator patterns.",
      category: "predator-hunts",
      location: "Llano, Texas",
      state: "TX",
      latitude: "30.7588",
      longitude: "-98.6747",
      pricePerDay: "450.00",
      pricingModel: "flat_rate",
      maxGuests: 3,
      images: [
        "https://images.unsplash.com/photo-1520637736862-4d197d17c55a?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop"
      ],
      amenities: ["Thermal imaging scopes", "Professional electronic calls", "Comfortable shooting houses", "Hot coffee and snacks", "Expert predator guide"],
      rules: ["Valid hunting license required", "Safety briefing mandatory", "No flashlights during hunts", "Quiet approach essential"],
      availableGame: ["Coyote", "Bobcat", "Grey Fox", "Raccoon"],
      hostOptions: ["Thermal scope rental", "Electronic calling equipment", "Shooting house setup", "Predator processing"],
      addOns: ['{"name":"Extended Night Hunt","price":125}', '{"name":"Premium Thermal Upgrade","price":100}', '{"name":"Pelt Processing","price":75}', '{"name":"Hunt Photography","price":150}'],
      customizableOptions: ['{"name":"Hunting License","price":25}', '{"name":"Additional Locations","price":85}', '{"name":"Private Guide","price":175}'],
      timeSlots: ["6:00 PM - 12:00 AM", "7:00 PM - 1:00 AM", "5:00 AM - 9:00 AM"],
      blockedDates: [],
      seasonalAvailability: '{"spring":{"available":true,"notes":"Active calling season"},"summer":{"available":true,"notes":"Great night hunting weather"},"fall":{"available":true,"notes":"Peak predator activity"},"winter":{"available":true,"notes":"Excellent thermal hunting conditions"}}',
      isActive: true,
      featured: true,
      rating: "4.8",
      reviewCount: 29,
      createdAt: new Date(),
    });

    this.listings.set(5, {
      id: 5,
      hostId: 3,
      title: "Hog Hunting Adventure - Year-Round Action",
      description: "Unlimited wild hog hunting on 4,500 acres of diverse Texas terrain. These invasive species provide exciting year-round hunting with multiple methods including spot & stalk, blinds, and night hunts.",
      category: "small-game",
      location: "Gonzales County, Texas",
      state: "TX",
      latitude: "29.5016",
      longitude: "-97.4517",
      pricePerDay: "350.00",
      pricingModel: "per_guest",
      maxGuests: 6,
      images: [
        "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop"
      ],
      amenities: ["Professional guides", "Multiple hunting blinds", "UTV transportation", "Field dressing included", "Meat processing available"],
      rules: ["Valid hunting license required", "Safety briefing mandatory", "No caliber restrictions", "Multiple hogs allowed"],
      availableGame: ["Wild Hog", "Axis Deer", "Whitetail Deer"],
      hostOptions: ["Rifle rental available", "Ammunition provided", "UTV transport", "Meat processing services"],
      addOns: ['{"name":"Night Thermal Hunt","price":175}', '{"name":"UTV Rental","price":125}', '{"name":"Meat Processing","price":125}', '{"name":"Taxidermy Services","price":200}'],
      customizableOptions: ['{"name":"Hunting License","price":25}', '{"name":"Extended Hunt Package","price":150}', '{"name":"Premium Ammunition","price":65}'],
      timeSlots: ["6:00 AM - 1:00 PM", "2:00 PM - 8:00 PM", "8:00 PM - 12:00 AM"],
      blockedDates: [],
      seasonalAvailability: '{"spring":{"available":true,"notes":"Great weather and active hogs"},"summer":{"available":true,"notes":"Early morning and evening recommended"},"fall":{"available":true,"notes":"Prime hunting season"},"winter":{"available":true,"notes":"Cold weather increases activity"}}',
      isActive: true,
      featured: false,
      rating: "4.6",
      reviewCount: 34,
      createdAt: new Date(),
    });

    this.listings.set(6, {
      id: 6,
      hostId: 2,
      title: "Wildlife Photography Safari - Capture the Hunt",
      description: "Non-hunting wildlife photography experience on our 6,000-acre ranch. Photograph deer, elk, wild turkeys, and other wildlife in their natural habitat with professional photography guidance.",
      category: "photography",
      location: "Medina, Texas",
      state: "TX",
      latitude: "29.7999",
      longitude: "-99.2447",
      pricePerDay: "285.00",
      pricingModel: "flat_rate",
      maxGuests: 4,
      images: [
        "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1582045350885-8ba7f2b8b90a?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop"
      ],
      amenities: ["Professional photography guide", "Wildlife blinds and hides", "UTV transportation", "Equipment rental available", "Lunch included"],
      rules: ["Quiet movement essential", "No flash photography", "Respect wildlife distances", "Follow guide instructions"],
      availableGame: ["Whitetail Deer", "Wild Turkey", "Axis Deer", "Various Birds"],
      hostOptions: ["Camera equipment rental", "Telephoto lens rental", "Tripod and stabilizers", "Memory cards"],
      addOns: ['{"name":"Professional Camera Rental","price":125}', '{"name":"Telephoto Lens Rental","price":175}', '{"name":"Photo Editing Session","price":85}', '{"name":"Print Package","price":65}'],
      customizableOptions: ['{"name":"Extended Session","price":100}', '{"name":"Sunrise Photography","price":75}', '{"name":"Private Guide","price":150}'],
      timeSlots: ["6:00 AM - 12:00 PM", "2:00 PM - 7:00 PM", "5:30 AM - 9:30 AM"],
      blockedDates: [],
      seasonalAvailability: '{"spring":{"available":true,"notes":"Wildlife very active, great lighting"},"summer":{"available":true,"notes":"Early morning sessions recommended"},"fall":{"available":true,"notes":"Rutting season - very active wildlife"},"winter":{"available":true,"notes":"Excellent visibility and animal activity"}}',
      isActive: true,
      featured: false,
      rating: "4.8",
      reviewCount: 22,
      createdAt: new Date(),
    });

    this.listings.set(7, {
      id: 7,
      hostId: 3,
      title: "Mexico Pacific Sailfish Adventure - 3 Day Charter",
      description: "Epic 3-day sailfish fishing expedition in the Pacific waters off Cabo San Lucas, Mexico. Target marlin, sailfish, dorado, and tuna with experienced local captains aboard luxury sportfishing vessels.",
      category: "fishing",
      location: "Cabo San Lucas, Baja California",
      state: "Mexico",
      latitude: "22.8905",
      longitude: "-109.9167",
      pricePerDay: "1,250.00",
      pricingModel: "flat_rate",
      maxGuests: 6,
      images: [
        "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop"
      ],
      amenities: ["Luxury 42-foot sportfisher", "Professional bilingual crew", "All tackle and bait", "3 days/2 nights accommodation", "Airport transfers", "All meals included"],
      rules: ["Valid passport required", "Fishing license included", "Catch and release encouraged for billfish", "Sun protection mandatory"],
      availableGame: ["Pacific Sailfish", "Blue Marlin", "Striped Marlin", "Dorado (Mahi-Mahi)", "Yellowfin Tuna"],
      hostOptions: ["Premium tackle upgrade", "Live bait rigging", "Professional fish cleaning", "Taxidermy coordination"],
      addOns: ['{"name":"Additional Fishing Day","price":800}', '{"name":"Luxury Resort Upgrade","price":450}', '{"name":"Professional Video Package","price":650}', '{"name":"Cabo Nightlife Tour","price":175}'],
      customizableOptions: ['{"name":"Private Boat Charter","price":1200}', '{"name":"Helicopter Fishing Tour","price":2500}', '{"name":"Gourmet Meal Upgrade","price":185}'],
      timeSlots: ["6:00 AM - 6:00 PM", "Multi-day Package"],
      blockedDates: ["2024-12-15", "2024-12-25", "2025-01-01"],
      seasonalAvailability: '{"spring":{"available":true,"notes":"Prime sailfish season begins"},"summer":{"available":true,"notes":"Peak marlin and dorado season"},"fall":{"available":true,"notes":"Excellent billfish conditions"},"winter":{"available":true,"notes":"Prime sailfish season - best time"}}',
      isActive: true,
      featured: true,
      rating: "4.9",
      reviewCount: 38,
      createdAt: new Date(),
    });

    this.listings.set(8, {
      id: 8,
      hostId: 1,
      title: "African Big Game Safari - 7 Day Luxury Experience",
      description: "Ultimate 7-day luxury safari experience in Tanzania's Serengeti and Ngorongoro Crater. Hunt dangerous game including Cape buffalo, leopard, and plains game with professional hunters in pristine African wilderness.",
      category: "hunting",
      location: "Serengeti National Park, Tanzania",
      state: "Tanzania",
      latitude: "-2.3333",
      longitude: "34.8333",
      pricePerDay: "2,850.00",
      pricingModel: "flat_rate",
      maxGuests: 4,
      images: [
        "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1582045350885-8ba7f2b8b90a?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=800&h=600&fit=crop"
      ],
      amenities: ["Luxury tented camp", "Professional hunters", "All meals and beverages", "Game drives", "Cultural village visits", "Airport transfers"],
      rules: ["Valid passport and visa required", "Hunting permits included", "International firearms permits required", "Yellow fever vaccination required"],
      availableGame: ["Cape Buffalo", "Leopard", "Plains Game", "Impala", "Warthog", "Zebra"],
      hostOptions: ["Rifle rental available", "Ammunition provided", "Trophy preparation", "Taxidermy services"],
      addOns: ['{"name":"Additional Hunting Day","price":1500}', '{"name":"Dangerous Game Upgrade","price":3500}', '{"name":"Professional Safari Video","price":1200}', '{"name":"Cultural Experience Add-on","price":450}'],
      customizableOptions: ['{"name":"Private Professional Hunter","price":2000}', '{"name":"Luxury Lodge Upgrade","price":800}', '{"name":"Extended Photo Safari","price":950}'],
      timeSlots: ["Multi-day Safari Package"],
      blockedDates: ["2024-12-20", "2025-01-15"],
      seasonalAvailability: '{"spring":{"available":true,"notes":"Excellent hunting conditions"},"summer":{"available":false,"notes":"Rainy season - limited access"},"fall":{"available":true,"notes":"Peak hunting season"},"winter":{"available":true,"notes":"Dry season - optimal hunting"}}',
      isActive: true,
      featured: true,
      rating: "4.9",
      reviewCount: 15,
      createdAt: new Date(),
    });

    // Add long-term lease listings
    this.listings.set(9, {
      id: 9,
      hostId: 2,
      title: "Premium Whitetail Ranch - 4 Month Hunting Season Lease",
      description: "Exclusive 3,200-acre whitetail ranch lease for the entire hunting season (September-December). Includes luxury lodge, food plots, feeders, and stands. Perfect for serious hunters wanting consistent access to trophy whitetail deer.",
      category: "Long-Term Lease",
      location: "Mason County, Texas",
      state: "TX",
      latitude: "30.7483",
      longitude: "-99.2267",
      pricePerDay: "12500.00",
      pricingModel: "flat_rate",
      maxGuests: 8,
      images: [
        "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1520637736862-4d197d17c55a?w=800&h=600&fit=crop"
      ],
      amenities: ["Luxury hunting lodge", "10 elevated shooting houses", "30+ protein feeders", "Food plots maintained", "ATV trails throughout", "Walk-in cooler", "Trophy prep area", "High-speed internet"],
      rules: ["Seasonal lease September-December only", "Maximum 8 hunters", "Buck management program required", "No doe hunting first month", "Trail cameras allowed"],
      availableGame: ["Whitetail Deer", "Wild Hog", "Turkey", "Dove"],
      hostOptions: ["Caretaker services", "Feeder maintenance", "Food plot management", "Trail camera monitoring"],
      addOns: ['{"name":"Caretaker Services","price":2500}', '{"name":"Trophy Processing","price":800}', '{"name":"Guided Hunts","price":1500}', '{"name":"ATV Rental","price":600}'],
      customizableOptions: ['{"name":"Extended Season Access","price":3000}', '{"name":"Exclusive Access","price":5000}', '{"name":"Food Plot Enhancement","price":1200}'],
      timeSlots: ["4-Month Seasonal Lease"],
      blockedDates: [],
      seasonalAvailability: '{"spring":{"available":false,"notes":"Off season - ranch management activities"},"summer":{"available":false,"notes":"Off season - habitat improvement"},"fall":{"available":true,"notes":"Prime hunting season - September through December"},"winter":{"available":true,"notes":"Extended season available with add-on"}}',
      isActive: true,
      featured: true,
      rating: "4.8",
      reviewCount: 12,
      createdAt: new Date(),
    });

    this.listings.set(10, {
      id: 10,
      hostId: 3,
      title: "Duck Hunting Paradise - 3 Month Waterfowl Lease",
      description: "Premium 1,800-acre waterfowl lease on private marsh and rice fields. Includes heated blind, decoy spreads, and boat access. Exclusive access during peak migration season (November-January).",
      category: "Long-Term Lease",
      location: "Beaumont, Texas",
      state: "TX",
      latitude: "30.0860",
      longitude: "-94.1019",
      pricePerDay: "8750.00",
      pricingModel: "flat_rate",
      maxGuests: 6,
      images: [
        "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop"
      ],
      amenities: ["Heated duck blinds", "Boat and motor included", "Decoy spreads provided", "Daily cleaning station", "Propane heaters", "Dry storage area", "Launching ramp access"],
      rules: ["Waterfowl season lease November-January", "Steel shot only", "Maximum 6 hunters per day", "Blind rotation schedule", "Daily bag limits enforced"],
      availableGame: ["Mallard", "Pintail", "Teal", "Gadwall", "Wigeon", "Canvasback"],
      hostOptions: ["Guide services", "Decoy setup", "Boat maintenance", "Blind cleaning"],
      addOns: ['{"name":"Professional Guide","price":1200}', '{"name":"Premium Decoy Package","price":800}', '{"name":"Retriever Training","price":600}', '{"name":"Duck Cleaning Service","price":400}'],
      customizableOptions: ['{"name":"Exclusive Daily Access","price":2000}', '{"name":"Extended Hours","price":500}', '{"name":"Additional Blinds","price":1000}'],
      timeSlots: ["3-Month Waterfowl Season"],
      blockedDates: [],
      seasonalAvailability: '{"spring":{"available":false,"notes":"Off season - marsh management"},"summer":{"available":false,"notes":"Breeding season - no hunting"},"fall":{"available":true,"notes":"Early season available"},"winter":{"available":true,"notes":"Peak migration season"}}',
      isActive: true,
      featured: false,
      rating: "4.7",
      reviewCount: 8,
      createdAt: new Date(),
    });

    this.listings.set(11, {
      id: 11,
      hostId: 1,
      title: "Colorado Elk Ranch - 3 Month Archery & Rifle Season Lease",
      description: "High-country elk ranch covering 5,000 acres of pristine Colorado wilderness. Seasonal lease includes cabin, ATV access, and exclusive hunting rights during archery and rifle seasons.",
      category: "Long-Term Lease",
      location: "Gunnison, Colorado", 
      state: "CO",
      latitude: "38.5447",
      longitude: "-106.9428",
      pricePerDay: "18500.00",
      pricingModel: "flat_rate",
      maxGuests: 6,
      images: [
        "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1582045350885-8ba7f2b8b90a?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=800&h=600&fit=crop"
      ],
      amenities: ["Mountain hunting cabin", "ATV trail system", "Game processing facility", "Freezer storage", "Spotting scopes", "Shooting range", "Satellite internet", "Emergency radio"],
      rules: ["Archery and rifle seasons included", "6-point minimum bull", "Cow elk tags available", "Hunter orange required", "No motorized vehicles off trails"],
      availableGame: ["Rocky Mountain Elk", "Mule Deer", "Black Bear", "Mountain Lion"],
      hostOptions: ["Packing services", "Meat processing", "Taxidermy coordination", "Equipment rental"],
      addOns: ['{"name":"Pack-out Service","price":2500}', '{"name":"Meat Processing","price":1200}', '{"name":"Trophy Care","price":800}', '{"name":"Guide Services","price":3500}'],
      customizableOptions: ['{"name":"Extended Season","price":5000}', '{"name":"Exclusive Access","price":8000}', '{"name":"Additional Tags","price":2000}'],
      timeSlots: ["3-Month Season Lease"],
      blockedDates: [],
      seasonalAvailability: '{"spring":{"available":false,"notes":"Off season - wildlife calving"},"summer":{"available":false,"notes":"Off season - habitat restoration"},"fall":{"available":true,"notes":"Prime elk season - September through November"},"winter":{"available":false,"notes":"Closed for wildlife protection"}}',
      isActive: true,
      featured: true,
      rating: "4.9",
      reviewCount: 6,
      createdAt: new Date(),
    });

    // Add resource providers
    this.resourceProviders.set(1, {
      id: 1,
      ownerId: 1,
      businessName: "Texas Trophy Taxidermy",
      category: "taxidermy",
      description: "Full-service taxidermy studio specializing in whitetail deer, elk, and waterfowl. Award-winning mounts with attention to detail and lifelike poses.",
      location: "Austin, Texas",
      state: "TX",
      latitude: "30.2672",
      longitude: "-97.7431",
      phone: "(512) 555-0123",
      email: "info@texastrophytaxidermy.com",
      website: "www.texastrophytaxidermy.com",
      hours: ["Mon-Fri: 8:00 AM - 6:00 PM", "Sat: 9:00 AM - 4:00 PM", "Sun: Closed"],
      services: ["Full shoulder mounts", "European skull mounts", "Life-size mounts", "Habitat scenes", "Rug mounts"],
      pricing: ["Whitetail shoulder mount: $450-550", "Elk shoulder mount: $850-950", "Duck mount: $125-175", "European skull: $125-200"],
      images: ["https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop"],
      specialties: ["Award-winning quality", "Fast turnaround", "Custom habitat scenes", "Trophy scoring"],
      isActive: true,
      featured: false,
      rating: "4.8",
      reviewCount: 45,
      createdAt: new Date(),
    });

    // Add a test booking for Premium Whitetail Ranch (long-term lease) to demonstrate seasonal blocking
    this.bookings.set(1, {
      id: 1,
      listingId: 9, // Premium Whitetail Ranch
      guestId: 1,
      checkIn: new Date('2024-09-01'), // Start of hunting season
      checkOut: new Date('2025-01-28'), // End of hunting season
      guests: 6,
      totalPrice: "12500.00",
      status: "confirmed",
      specialRequests: "Seasonal hunting lease for 2024-2025 hunting season",
      createdAt: new Date(),
    });

    // Add Multi-day Expeditions listings
    this.listings.set(12, {
      id: 12,
      hostId: 1,
      title: "African Safari - 7 Day Big Five Experience",
      description: "Once-in-a-lifetime 7-day African safari in Tanzania's Serengeti. Professional guides, luxury tented camp, all meals included. Hunt for Big Five game including lion, leopard, elephant, rhino, and buffalo.",
      category: "Multi-day Expeditions",
      location: "Serengeti, Tanzania",
      state: "International",
      latitude: "-2.3333",
      longitude: "34.8333",
      pricePerDay: "4850.00",
      pricingModel: "per_person",
      maxGuests: 6,
      images: [
        "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1549366021-9f761d040a94?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop"
      ],
      amenities: ["Luxury tented accommodation", "Professional hunting guides", "All meals and beverages", "Ground transportation", "Trophy preparation", "Taxidermy coordination", "Airport transfers", "Laundry service"],
      rules: ["Valid hunting license required", "International permits included", "Minimum 7-day stay", "Professional guides mandatory", "Trophy export assistance"],
      availableGame: ["African Lion", "African Leopard", "African Elephant", "Cape Buffalo", "Black Rhino", "Plains Game"],
      hostOptions: ["Trophy shipping", "Taxidermy services", "Photography packages", "Cultural experiences"],
      addOns: ['{"name":"Trophy Shipping","price":2500}', '{"name":"Professional Photography","price":1200}', '{"name":"Extended Stay","price":650}', '{"name":"Cultural Village Tour","price":300}'],
      customizableOptions: ['{"name":"Private Vehicle","price":500}', '{"name":"Premium Accommodation","price":800}', '{"name":"Additional Hunting Days","price":750}'],
      timeSlots: ["7-Day Package"],
      blockedDates: [],
      seasonalAvailability: '{"spring":{"available":true,"notes":"Excellent hunting season"},"summer":{"available":true,"notes":"Prime wildlife viewing"},"fall":{"available":true,"notes":"Great weather conditions"},"winter":{"available":false,"notes":"Rainy season - limited access"}}',
      isActive: true,
      featured: true,
      rating: "4.9",
      reviewCount: 23,
      createdAt: new Date(),
    });

    this.listings.set(13, {
      id: 13,
      hostId: 2,
      title: "Alaska Wilderness - 10 Day Fishing & Hunting Expedition",
      description: "Ultimate Alaska wilderness experience combining salmon fishing and big game hunting. Fly-in remote camp, professional guides, and pristine wilderness. Hunt for moose, bear, and caribou while fishing world-class salmon runs.",
      category: "Multi-day Expeditions",
      location: "Denali National Park, Alaska",
      state: "AK",
      latitude: "63.1148",
      longitude: "-151.1926",
      pricePerDay: "3200.00",
      pricingModel: "per_person",
      maxGuests: 4,
      images: [
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1444927714506-8492d94b5ba0?w=800&h=600&fit=crop",
        "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop"
      ],
      amenities: ["Remote wilderness camp", "Float plane access", "Professional guides", "All meals included", "Fishing equipment", "Hunting rifles", "Trophy care", "Satellite communication"],
      rules: ["Alaska hunting/fishing licenses required", "Minimum 10-day stay", "Fly-in access only", "Weather dependent", "Small group sizes"],
      availableGame: ["Alaskan Brown Bear", "Black Bear", "Moose", "Caribou", "King Salmon", "Silver Salmon", "Rainbow Trout"],
      hostOptions: ["Meat processing", "Trophy shipping", "Fishing gear", "Photography services"],
      addOns: ['{"name":"Trophy Shipping","price":1800}', '{"name":"Extra Fishing Day","price":450}', '{"name":"Bear Viewing Tour","price":600}', '{"name":"Scenic Flight","price":350}'],
      customizableOptions: ['{"name":"Private Guide","price":800}', '{"name":"Premium Gear","price":300}', '{"name":"Extended Stay","price":320}'],
      timeSlots: ["10-Day Package"],
      blockedDates: [],
      seasonalAvailability: '{"spring":{"available":false,"notes":"Ice breakup season"},"summer":{"available":true,"notes":"Peak salmon runs"},"fall":{"available":true,"notes":"Prime hunting season"},"winter":{"available":false,"notes":"Extreme weather conditions"}}',
      isActive: true,
      featured: true,
      rating: "4.8",
      reviewCount: 16,
      createdAt: new Date(),
    });

    this.currentUserId = 3;
    this.currentListingId = 13;
    this.currentBookingId = 1;
    this.currentResourceProviderId = 1;
  }

  // Rest of the implementation remains the same...
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    for (const user of this.users.values()) {
      if (user.email === email) return user;
    }
    return undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    for (const user of this.users.values()) {
      if (user.username === username) return user;
    }
    return undefined;
  }

  async getUserBySocialId(provider: 'google' | 'facebook' | 'instagram', socialId: string): Promise<User | undefined> {
    for (const user of this.users.values()) {
      if (provider === 'google' && user.googleId === socialId) return user;
      if (provider === 'facebook' && user.facebookId === socialId) return user;
      if (provider === 'instagram' && user.instagramId === socialId) return user;
    }
    return undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = ++this.currentUserId;
    const user: User = {
      id,
      rating: "0.0",
      reviewCount: 0,
      ...insertUser,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getListing(id: number): Promise<Listing | undefined> {
    return this.listings.get(id);
  }

  async getListings(filters?: {
    category?: string;
    location?: string;
    state?: string;
    minPrice?: number;
    maxPrice?: number;
    featured?: boolean;
  }): Promise<Listing[]> {
    let listings = Array.from(this.listings.values()).filter(listing => listing.isActive);

    if (filters) {
      if (filters.category) {
        listings = listings.filter(listing => listing.category === filters.category);
      }
      if (filters.location) {
        listings = listings.filter(listing => 
          listing.location.toLowerCase().includes(filters.location!.toLowerCase()) ||
          listing.state.toLowerCase().includes(filters.location!.toLowerCase())
        );
      }
      if (filters.state) {
        listings = listings.filter(listing => listing.state === filters.state);
      }
      if (filters.minPrice !== undefined) {
        listings = listings.filter(listing => parseFloat(listing.pricePerDay) >= filters.minPrice!);
      }
      if (filters.maxPrice !== undefined) {
        listings = listings.filter(listing => parseFloat(listing.pricePerDay) <= filters.maxPrice!);
      }
      if (filters.featured !== undefined) {
        listings = listings.filter(listing => listing.featured === filters.featured);
      }
    }

    // Sort by featured first, then by rating, then by creation date
    return listings.sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      if (a.rating !== b.rating) return parseFloat(b.rating || '0') - parseFloat(a.rating || '0');
      return (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0);
    });
  }

  async getListingsByHost(hostId: number): Promise<Listing[]> {
    return Array.from(this.listings.values()).filter(listing => listing.hostId === hostId);
  }

  async createListing(insertListing: InsertListing): Promise<Listing> {
    const id = ++this.currentListingId;
    const listing: Listing = {
      id,
      rating: "0.0",
      reviewCount: 0,
      createdAt: new Date(),
      ...insertListing,
    };
    this.listings.set(id, listing);
    return listing;
  }

  async updateListing(id: number, updates: Partial<Listing>): Promise<Listing | undefined> {
    const listing = this.listings.get(id);
    if (!listing) return undefined;
    
    const updatedListing = { ...listing, ...updates };
    this.listings.set(id, updatedListing);
    return updatedListing;
  }

  async deleteListing(id: number): Promise<boolean> {
    return this.listings.delete(id);
  }

  async getBooking(id: number): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async getBookingsByGuest(guestId: number): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(booking => booking.guestId === guestId);
  }

  async getBookingsByHost(hostId: number): Promise<Booking[]> {
    const hostListings = await this.getListingsByHost(hostId);
    const hostListingIds = new Set(hostListings.map(listing => listing.id));
    return Array.from(this.bookings.values()).filter(booking => hostListingIds.has(booking.listingId));
  }

  async getBookingsByListing(listingId: number): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(booking => booking.listingId === listingId);
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = ++this.currentBookingId;
    const booking: Booking = {
      id,
      createdAt: new Date(),
      ...insertBooking,
    };
    this.bookings.set(id, booking);
    return booking;
  }

  async updateBooking(id: number, updates: Partial<Booking>): Promise<Booking | undefined> {
    const booking = this.bookings.get(id);
    if (!booking) return undefined;
    
    const updatedBooking = { ...booking, ...updates };
    this.bookings.set(id, updatedBooking);
    return updatedBooking;
  }

  async getReview(id: number): Promise<Review | undefined> {
    return this.reviews.get(id);
  }

  async getReviewsByListing(listingId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(review => review.bookingId && this.bookings.get(review.bookingId)?.listingId === listingId);
  }

  async getReviewsByUser(userId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(review => review.reviewerId === userId);
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = ++this.currentReviewId;
    const review: Review = {
      id,
      createdAt: new Date(),
      ...insertReview,
    };
    this.reviews.set(id, review);
    return review;
  }

  async getMessage(id: number): Promise<Message | undefined> {
    return this.messages.get(id);
  }

  async getMessagesBetweenUsers(userId1: number, userId2: number): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter(message => 
        (message.senderId === userId1 && message.receiverId === userId2) ||
        (message.senderId === userId2 && message.receiverId === userId1)
      )
      .sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0));
  }

  async getConversations(userId: number): Promise<Message[]> {
    const userMessages = Array.from(this.messages.values())
      .filter(message => message.senderId === userId || message.receiverId === userId);
    
    const conversations = new Map<number, Message>();
    
    for (const message of userMessages) {
      const otherUserId = message.senderId === userId ? message.receiverId : message.senderId;
      const existing = conversations.get(otherUserId);
      
      if (!existing || (message.createdAt?.getTime() || 0) > (existing.createdAt?.getTime() || 0)) {
        conversations.set(otherUserId, message);
      }
    }
    
    return Array.from(conversations.values())
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = ++this.currentMessageId;
    const message: Message = {
      id,
      createdAt: new Date(),
      ...insertMessage,
    };
    this.messages.set(id, message);
    return message;
  }

  async markMessageAsRead(id: number): Promise<boolean> {
    const message = this.messages.get(id);
    if (!message) return false;
    
    message.isRead = true;
    this.messages.set(id, message);
    return true;
  }

  async getResourceProvider(id: number): Promise<ResourceProvider | undefined> {
    return this.resourceProviders.get(id);
  }

  async getResourceProviders(filters?: {
    category?: string;
    location?: string;
    state?: string;
    featured?: boolean;
  }): Promise<ResourceProvider[]> {
    let providers = Array.from(this.resourceProviders.values()).filter(provider => provider.isActive);

    if (filters) {
      if (filters.category) {
        providers = providers.filter(provider => provider.category === filters.category);
      }
      if (filters.location) {
        providers = providers.filter(provider => 
          provider.location.toLowerCase().includes(filters.location!.toLowerCase()) ||
          provider.state.toLowerCase().includes(filters.location!.toLowerCase())
        );
      }
      if (filters.state) {
        providers = providers.filter(provider => provider.state === filters.state);
      }
      if (filters.featured !== undefined) {
        providers = providers.filter(provider => provider.featured === filters.featured);
      }
    }

    return providers.sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return parseFloat(b.rating || '0') - parseFloat(a.rating || '0');
    });
  }

  async getResourceProvidersByOwner(ownerId: number): Promise<ResourceProvider[]> {
    return Array.from(this.resourceProviders.values()).filter(provider => provider.ownerId === ownerId);
  }

  async createResourceProvider(insertProvider: InsertResourceProvider): Promise<ResourceProvider> {
    const id = ++this.currentResourceProviderId;
    const provider: ResourceProvider = {
      id,
      rating: "0.0",
      reviewCount: 0,
      isActive: true,
      featured: false,
      createdAt: new Date(),
      ...insertProvider,
    };
    this.resourceProviders.set(id, provider);
    return provider;
  }

  async updateResourceProvider(id: number, updates: Partial<ResourceProvider>): Promise<ResourceProvider | undefined> {
    const provider = this.resourceProviders.get(id);
    if (!provider) return undefined;
    
    const updatedProvider = { ...provider, ...updates };
    this.resourceProviders.set(id, updatedProvider);
    return updatedProvider;
  }

  async deleteResourceProvider(id: number): Promise<boolean> {
    return this.resourceProviders.delete(id);
  }
}

export const storage = new MemStorage();