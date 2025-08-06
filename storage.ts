import {
  users,
  listings,
  bookings,
  reviews,
  messages,
  resourceProviders,
  carouselVideos,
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
  type CarouselVideo,
  type InsertCarouselVideo,
} from "@shared/schema";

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

  // Carousel Video methods
  getCarouselVideos(): Promise<CarouselVideo[]>;
  createCarouselVideo(video: InsertCarouselVideo): Promise<CarouselVideo>;
  updateCarouselVideo(id: number, updates: Partial<CarouselVideo>): Promise<CarouselVideo | undefined>;
  deleteCarouselVideo(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private listings: Map<number, Listing>;
  private bookings: Map<number, Booking>;
  private reviews: Map<number, Review>;
  private messages: Map<number, Message>;
  private resourceProviders: Map<number, ResourceProvider>;
  private carouselVideos: Map<number, CarouselVideo>;
  
  private currentUserId: number;
  private currentListingId: number;
  private currentBookingId: number;
  private currentReviewId: number;
  private currentMessageId: number;
  private currentResourceProviderId: number;
  private currentCarouselVideoId: number;

  constructor() {
    this.users = new Map();
    this.listings = new Map();
    this.bookings = new Map();
    this.reviews = new Map();
    this.messages = new Map();
    this.resourceProviders = new Map();
    this.carouselVideos = new Map();
    
    this.currentUserId = 1;
    this.currentListingId = 1;
    this.currentBookingId = 1;
    this.currentReviewId = 1;
    this.currentMessageId = 1;
    this.currentResourceProviderId = 1;
    this.currentCarouselVideoId = 1;

    this.seedData();
  }

  private seedData() {
    // Create sample users
    const sampleUsers: User[] = [
      {
        id: 1,
        username: "johndoe",
        email: "john@example.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
        phone: "+1-555-0123",
        bio: "Experienced hunting guide with 15 years in the field.",
        isHost: true,
        profileImage: null,
        rating: "4.9",
        reviewCount: 23,
        googleId: null,
        facebookId: null,
        instagramId: null,
        isBanned: false,
        banReason: null,
        bannedAt: null,
        isAdmin: false,
      },
      {
        id: 2,
        username: "sarahfish",
        email: "sarah@example.com",
        password: "password123",
        firstName: "Sarah",
        lastName: "Johnson",
        phone: "+1-555-0124",
        bio: "Professional fly fishing instructor and guide.",
        isHost: true,
        profileImage: null,
        rating: "4.8",
        reviewCount: 31,
        googleId: null,
        facebookId: null,
        instagramId: null,
        isBanned: false,
        banReason: null,
        bannedAt: null,
        isAdmin: false,
      },
      {
        id: 3,
        username: "admin",
        email: "admin@dreamhnf.com",
        password: "admin123",
        firstName: "Admin",
        lastName: "User",
        phone: "+1-555-0001",
        bio: "Platform administrator.",
        isHost: false,
        profileImage: null,
        rating: "5.0",
        reviewCount: 0,
        googleId: null,
        facebookId: null,
        instagramId: null,
        isBanned: false,
        banReason: null,
        bannedAt: null,
        isAdmin: true,
      },
      {
        id: 4,
        username: "testguest",
        email: "guest@example.com",
        password: "password123",
        firstName: "Test",
        lastName: "Guest",
        phone: "+1-555-0125",
        bio: "Test guest for booking.",
        isHost: false,
        profileImage: null,
        rating: "0",
        reviewCount: 0,
        googleId: null,
        facebookId: null,
        instagramId: null,
        isBanned: false,
        banReason: null,
        bannedAt: null,
        isAdmin: false,
      },
    ];

    sampleUsers.forEach(user => {
      this.users.set(user.id, user);
      this.currentUserId = Math.max(this.currentUserId, user.id + 1);
    });

    // Create sample listings
    const sampleListings: Listing[] = [
      {
        id: 1,
        hostId: 1,
        title: "Luxury Whitetail Hunting Lodge",
        description: "Experience the ultimate whitetail hunting adventure on our private 1,200-acre ranch in the heart of Texas Hill Country. Our luxury lodge combines rustic charm with modern amenities.",
        category: "hunting",
        location: "Hill Country, Texas",
        state: "TX",
        latitude: "30.2672",
        longitude: "-98.7500",
        pricePerDay: "275.00",
        pricingModel: "per_guest",
        maxGuests: 6,
        images: [
          "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800&h=600&fit=crop", // Deer in forest
          "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop", // Hunting cabin
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop", // Forest wildlife
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop"  // Mountain wildlife
        ],
        amenities: ["Professional guide", "Luxury accommodation", "All meals included", "Game processing"],
        rules: ["Valid hunting license required", "Safety briefing mandatory", "No alcohol during hunting"],
        availableGame: ["Whitetail deer", "Mule deer", "Wild hogs", "Turkey"],
        hostOptions: ["Airport pickup", "Scouting service", "Equipment rental", "Guide service"],
        addOns: ['{"name":"Wild Pig Hunt","price":150}', '{"name":"Turkey Hunt","price":100}', '{"name":"Professional Photography","price":200}'],
        customizableOptions: ['{"name":"Extra Guide","price":75}', '{"name":"Meal Upgrades","price":30}', '{"name":"Game Cleaning","price":75}'],
        timeSlots: [],
        blockedDates: [],
        seasonalAvailability: '{"spring":{"available":true,"notes":"Peak season for turkey hunting"},"summer":{"available":true,"notes":"Great weather conditions"},"fall":{"available":true,"notes":"Prime deer hunting season"},"winter":{"available":false,"notes":"Closed for equipment maintenance"}}',
        isActive: true,
        featured: true,
        rating: "4.9",
        reviewCount: 23,
        createdAt: new Date(),
      },
      {
        id: 2,
        hostId: 2,
        title: "Alpine Trout Fishing Experience",
        description: "Remote lake access with pristine cutthroat trout. Perfect for experienced anglers looking for a challenge in stunning mountain scenery.",
        category: "fishing",
        location: "Rocky Mountain National Park",
        state: "CO",
        latitude: "40.3428",
        longitude: "-105.6836",
        pricePerDay: "150.00",
        pricingModel: "per_guest",
        maxGuests: 4,
        images: [
          "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop", // Salmon fishing
          "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=600&fit=crop", // Fish jumping
          "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop", // Tropical fish
          "https://images.unsplash.com/photo-1471851079849-42071ad5c741?w=800&h=600&fit=crop"  // Fishing boat
        ],
        amenities: ["Expert guide", "Equipment provided", "Hiking access", "Photography opportunities"],
        rules: ["Fishing license required", "Catch and release only", "Weather dependent"],
        availableGame: ["Cutthroat trout", "Rainbow trout", "Brook trout"],
        hostOptions: ["Equipment rental", "Fishing license assistance", "Photography service", "Transportation"],
        addOns: ['{"name":"Extended Hours","price":75}', '{"name":"Fly Fishing Lessons","price":100}'],
        customizableOptions: ['{"name":"Equipment Rental","price":40}', '{"name":"Lunch Package","price":25}'],
        timeSlots: ["6:00 AM - 10:00 AM", "10:00 AM - 2:00 PM", "2:00 PM - 6:00 PM"],
        blockedDates: [],
        seasonalAvailability: '{"spring":{"available":true,"notes":"Prime fishing season"},"summer":{"available":true,"notes":"Peak season with warmer weather"},"fall":{"available":true,"notes":"Beautiful fall colors"},"winter":{"available":false,"notes":"Lake access closed due to snow"}}',
        isActive: true,
        featured: true,
        rating: "4.8",
        reviewCount: 18,
        createdAt: new Date(),
      },
      {
        id: 3,
        hostId: 1,
        title: "Big Game Hunting Expedition",
        description: "Multi-day elk and deer hunting experience in pristine wilderness. Includes meals, lodging, and professional guides with 20+ years experience.",
        category: "hunting",
        location: "Yellowstone Region, Montana",
        state: "MT",
        latitude: "45.7781",
        longitude: "-110.6680",
        pricePerDay: "450.00",
        pricingModel: "flat_rate",
        maxGuests: 4,
        images: [
          "https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=800&h=600&fit=crop", // Elk in wilderness
          "https://images.unsplash.com/photo-1520637836862-4d197d17c55a?w=800&h=600&fit=crop", // Mountain hunting lodge
          "https://images.unsplash.com/photo-1444927714506-8492d94b5ba0?w=800&h=600&fit=crop", // Mountain wildlife
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop"  // Rocky mountains
        ],
        amenities: ["Expert guides", "All meals included", "Rustic cabin lodging", "Game processing", "Equipment provided"],
        rules: ["Valid hunting license and tags required", "Physical fitness assessment", "No alcohol during hunt days"],
        availableGame: ["Elk", "Mule deer", "Whitetail deer", "Black bear"],
        hostOptions: ["Equipment provided", "Guide service", "Airport pickup", "Taxidermy assistance"],
        addOns: ['{"name":"Black Bear Hunt","price":300}', '{"name":"Extended 5-day Package","price":800}', '{"name":"Professional Video Documentation","price":250}'],
        customizableOptions: ['{"name":"Premium Lodging Upgrade","price":100}', '{"name":"Airport Pickup","price":150}'],
        timeSlots: [],
        blockedDates: [],
        seasonalAvailability: '{"spring":{"available":true,"notes":"Excellent hunting conditions"},"summer":{"available":true,"notes":"Peak season for elk"},"fall":{"available":true,"notes":"Prime hunting season"},"winter":{"available":false,"notes":"Weather conditions make access difficult"}}',
        isActive: true,
        featured: true,
        rating: "4.9",
        reviewCount: 15,
        createdAt: new Date(),
      },
      {
        id: 4,
        hostId: 2,
        title: "Deep Sea Fishing Charter",
        description: "Full-day offshore fishing adventure targeting tuna, mahi-mahi, and marlin. All equipment and bait provided with experienced captain and crew.",
        category: "fishing",
        location: "Gulf Coast, Florida",
        state: "FL",
        latitude: "27.7663",
        longitude: "-82.6404",
        pricePerDay: "200.00",
        pricingModel: "per_guest",
        maxGuests: 6,
        images: [
          "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop", // Tropical fish underwater
          "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=600&fit=crop", // Deep sea fishing
          "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&h=600&fit=crop", // Fish jumping
          "https://images.unsplash.com/photo-1471851079849-42071ad5c741?w=800&h=600&fit=crop"  // Fishing charter boat
        ],
        amenities: ["Professional captain", "All fishing equipment", "Bait and tackle", "Fish cleaning", "Ice and coolers"],
        rules: ["Coast Guard safety briefing required", "No experience necessary", "Weather dependent"],
        availableGame: ["Tuna", "Mahi-mahi", "Marlin", "Grouper", "Snapper"],
        hostOptions: ["Equipment provided", "Bait included", "Fish cleaning", "Ice and coolers"],
        addOns: ['{"name":"Overnight Trip","price":400}', '{"name":"Shark Fishing Add-on","price":150}', '{"name":"Spearfishing Gear Rental","price":75}'],
        customizableOptions: ['{"name":"Fishing License","price":17}', '{"name":"Lunch Catering","price":35}', '{"name":"Beverage Package","price":25}'],
        timeSlots: ["6:00 AM - 10:00 AM", "10:00 AM - 2:00 PM", "2:00 PM - 6:00 PM"],
        blockedDates: [],
        seasonalAvailability: '{"spring":{"available":true,"notes":"Excellent fishing conditions"},"summer":{"available":true,"notes":"Peak season with calm seas"},"fall":{"available":true,"notes":"Great weather for deep sea fishing"},"winter":{"available":false,"notes":"Rough seas and storms"}}',
        isActive: true,
        featured: true,
        rating: "4.7",
        reviewCount: 28,
        createdAt: new Date(),
      },
      {
        id: 5,
        hostId: 3,
        title: "Coyote Predator Hunt - Night Vision Experience",
        description: "Elite predator hunting experience targeting coyotes on our 2,800-acre ranch. Professional thermal scopes and night vision equipment provided. Dawn and dusk hunts with experienced guides who know the land and predator patterns.",
        category: "predator-hunts",
        location: "Panhandle Plains, Texas",
        state: "TX",
        latitude: "35.2220",
        longitude: "-101.8313",
        pricePerDay: "325.00",
        pricingModel: "flat_rate",
        maxGuests: 4,
        images: [
          "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1520637836862-4d197d17c55a?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop"
        ],
        amenities: ["Thermal imaging scopes", "Professional calling equipment", "Comfortable hunting blinds", "Hot coffee and snacks", "Professional guide"],
        rules: ["Valid hunting license required", "Safety briefing mandatory", "No flash lights during hunts"],
        customizableOptions: ["Extended hunt package ($75/additional 4 hours)", "Premium thermal scope upgrade ($50)", "Coyote pelt processing ($40)", "Ranch pickup service ($30)"],
        addOns: ["Bobcat hunting add-on (+$200)", "Wild hog night hunt (+$150)", "Professional hunt photography (+$175)"],
        availableGame: ["Coyote", "Bobcat", "Wild Hog"],
        hostOptions: ["Night vision rental", "Calling equipment", "Thermal scopes", "Hunting blinds"],
        isActive: true,
        featured: true,
        rating: "4.8",
        reviewCount: 12,
        timeSlots: ["6:00 AM", "7:00 AM", "8:00 AM"],
        blockedDates: [],
        seasonalAvailability: '{"spring":{"available":true,"notes":""},"summer":{"available":true,"notes":""},"fall":{"available":true,"notes":""},"winter":{"available":false,"notes":""}}',
        createdAt: new Date(),
      },
      {
        id: 6,
        hostId: 2,
        title: "Off-Season Wildlife Photography Workshop",
        description: "Capture stunning wildlife during Colorado's off-season hunting period. Professional wildlife photographer guides you to prime locations for elk, deer, and mountain wildlife photography. All skill levels welcome.",
        category: "photography",
        location: "Rocky Mountain Region, Colorado",
        state: "CO",
        latitude: "40.1752",
        longitude: "-105.5217",
        pricePerDay: "185.00",
        pricingModel: "per_guest",
        maxGuests: 6,
        images: [
          "https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1444927714506-8492d94b5ba0?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop"
        ],
        amenities: ["Professional photography guide", "Prime location access", "Equipment recommendations", "Photo editing tips", "Wildlife tracking"],
        rules: ["Respect wildlife distances", "No hunting during photography season", "Weather dependent"],
        customizableOptions: ["Camera equipment rental ($60/day)", "Private guide upgrade ($100)", "Photo editing workshop (+$75)", "Extended hours package ($50)"],
        addOns: ["Professional print package (+$125)", "Advanced wildlife tracking course (+$150)", "Drone photography add-on (+$200)"],
        availableGame: ["Elk observation", "Deer photography", "Bird watching", "Mountain wildlife"],
        hostOptions: ["Photography guidance", "Wildlife tracking", "Location scouting", "Equipment advice"],
        isActive: true,
        featured: true,
        rating: "4.9",
        reviewCount: 8,
        timeSlots: ["7:00 AM", "8:00 AM", "9:00 AM"],
        blockedDates: [],
        seasonalAvailability: '{"spring":{"available":true,"notes":""},"summer":{"available":true,"notes":""},"fall":{"available":true,"notes":""},"winter":{"available":true,"notes":""}}',
        createdAt: new Date(),
      },
      {
        id: 7,
        hostId: 1,
        title: "Morning Glory Dove Hunt",
        description: "Classic dove hunting experience on premium agricultural fields. High-volume shooting opportunity during peak migration. Includes field setup, decoys, and guide service on our 800-acre sunflower and milo fields.",
        category: "bird-hunting",
        location: "Lubbock County, Texas",
        state: "TX",
        latitude: "33.5779",
        longitude: "-101.8552",
        pricePerDay: "175.00",
        pricingModel: "per_guest",
        maxGuests: 8,
        images: [
          "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop"
        ],
        amenities: ["Field guides", "Decoy setup", "Shell cart service", "Cold beverages", "Field cleaning station"],
        rules: ["Valid hunting license and stamps required", "Steel shot only", "Hunter safety required"],
        customizableOptions: ["Ammunition package ($45 per flat)", "Lunch catering ($25/person)", "Shell boy service ($35)", "Gun rental ($40/day)"],
        addOns: ["Quail hunting combo (+$125)", "Professional bird cleaning (+$3/bird)", "Extended afternoon hunt (+$75)"],
        availableGame: ["Mourning Dove", "White-winged Dove", "Quail"],
        hostOptions: ["Field setup", "Decoy service", "Guide assistance", "Shell cart"],
        isActive: true,
        featured: true,
        rating: "4.7",
        reviewCount: 19,
        timeSlots: ["6:00 AM", "7:00 AM", "2:00 PM"],
        blockedDates: [],
        seasonalAvailability: '{"spring":{"available":true,"notes":""},"summer":{"available":true,"notes":""},"fall":{"available":true,"notes":""},"winter":{"available":false,"notes":""}}',
        createdAt: new Date(),
      },
      {
        id: 8,
        hostId: 2,
        title: "Premium Black Bear Hunting - British Columbia Wilderness",
        description: "Experience the ultimate black bear hunting adventure in the pristine wilderness of British Columbia. Our remote fly-in territory offers exceptional bear populations with trophy-class animals. Professional guides with 20+ years experience provide comprehensive service including pre-hunt scouting, baiting, and field care. Accommodations at our wilderness lodge include gourmet meals and comfortable lodging.",
        category: "hunting",
        location: "Remote Wilderness Territory, British Columbia",
        state: "BC",
        latitude: "54.7267",
        longitude: "-127.6476",
        pricePerDay: "850.00",
        pricingModel: "per_guest",
        maxGuests: 4,
        images: [
          "/attached_assets/bear_hunt_1.svg",
          "/attached_assets/bear_hunt_2.svg",
          "/attached_assets/bear_hunt_3.svg",
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop"
        ],
        amenities: ["Professional Guide", "Wilderness Lodge", "All Meals", "Fly-in Transportation", "Field Dressing", "Trophy Care", "Emergency Communication", "First Aid Kit"],
        rules: ["Valid hunting license required", "Bear tag/permit mandatory", "Firearms certificate required", "Physical fitness assessment", "Safety briefing mandatory", "Weather dependent", "Minimum age 16"],
        customizableOptions: ["Extended 7-day hunt package (+$1200)", "Trophy preparation service (+$300)", "Professional hunt photography (+$500)", "Taxidermy consultation (+$150)"],
        addOns: ["Additional bear tag (+$400)", "Fly fishing combo (+$300)", "Wolf hunting add-on (+$600)", "Professional videography (+$750)"],
        availableGame: ["Black Bear", "Wolf", "Mountain Goat"],
        hostOptions: ["Pre-hunt scouting", "Bait site preparation", "Trophy field care", "Meat processing", "Flight coordination"],
        isActive: true,
        featured: true,
        rating: "4.9",
        reviewCount: 23,
        timeSlots: ["5:00 AM - 9:00 AM", "6:00 PM - 8:00 PM", "All Day Tracking"],
        blockedDates: ["2025-07-15", "2025-08-20", "2025-09-10"],
        seasonalAvailability: '{"spring":{"available":true,"notes":"Peak season for color phase bears"},"summer":{"available":true,"notes":"Excellent berry feeding activity"},"fall":{"available":true,"notes":"Pre-hibernation feeding - largest bears"},"winter":{"available":false,"notes":"Closed season - bear hibernation"}}',
        createdAt: new Date(),
      },
      {
        id: 9,
        hostId: 3,
        title: "African Safari Adventure - Multi-Species Hunt",
        description: "7-day luxury African safari in South Africa's premier hunting concessions. Multiple species available including kudu, impala, warthog, and plains game. Professional hunters, luxury accommodations, and all meals included.",
        category: "hunting",
        location: "Limpopo Province, South Africa",
        state: "International",
        latitude: "-24.0",
        longitude: "29.0",
        pricePerDay: "850.00",
        pricingModel: "flat_rate",
        maxGuests: 4,
        images: [
          "https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1444927714506-8492d94b5ba0?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop"
        ],
        amenities: ["Professional hunter guide", "Luxury lodge accommodation", "All meals and beverages", "Airport transfers", "Trophy preparation"],
        rules: ["International hunting permits required", "Rifle import permits needed", "Health certificates required"],
        customizableOptions: ["Additional species permits (varies)", "Taxidermy services (varies)", "Rifle rental ($75/day)", "Extra days ($650/day)"],
        addOns: ["Dangerous game upgrade (+$2500)", "Photography safari add-on (+$400)", "Cultural village tour (+$150)", "Wine country excursion (+$200)"],
        availableGame: ["Kudu", "Impala", "Warthog", "Bushbuck", "Springbok", "Zebra", "Blue Wildebeest", "Eland"],
        hostOptions: ["Professional hunter", "Tracking team", "Skinning service", "Trophy preparation"],
        isActive: true,
        featured: true,
        rating: "4.9",
        reviewCount: 6,
        timeSlots: ["5:00 AM", "6:00 AM", "7:00 AM"],
        blockedDates: [],
        seasonalAvailability: '{"spring":{"available":true,"notes":""},"summer":{"available":true,"notes":""},"fall":{"available":true,"notes":""},"winter":{"available":true,"notes":""}}',
        createdAt: new Date(),
      },
      {
        id: 10,
        hostId: 2,
        title: "Morning Glory Dove Hunt - Opening Day Special",
        description: "Opening day dove hunting on 500+ acres of prime sunflower and grain fields. Excellent dove action with comfortable shooting positions and ample parking. Cleaning station and cold beverages provided.",
        category: "bird-hunting",
        location: "Corpus Christi Region, Texas",
        state: "TX",
        latitude: "27.8006",
        longitude: "-97.3964",
        pricePerDay: "125.00",
        pricingModel: "per_guest",
        maxGuests: 12,
        images: [
          "https://images.unsplash.com/photo-1444927714506-8492d94b5ba0?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop"
        ],
        amenities: ["Prime dove fields", "Cold beverages", "Cleaning station", "Ample parking", "Shooting positions"],
        rules: ["Valid hunting license required", "Non-toxic shot only", "Bag limit enforcement"],
        customizableOptions: ["Shell rental ($25/box)", "Gun rental ($35/day)", "Cleaning service ($20)", "Lunch package ($15)"],
        addOns: ["Extended day hunt (+$50)", "Professional cleaning (+$25)", "Guided field tour (+$30)"],
        availableGame: ["Mourning Dove", "White-winged Dove"],
        hostOptions: ["Field guidance", "Shot placement tips", "Species identification", "Safety briefing"],
        isActive: true,
        featured: false,
        rating: "4.6",
        reviewCount: 18,
        timeSlots: ["6:00 AM", "7:00 AM", "2:00 PM"],
        blockedDates: [],
        seasonalAvailability: '{"spring":{"available":true,"notes":""},"summer":{"available":true,"notes":""},"fall":{"available":true,"notes":""},"winter":{"available":false,"notes":""}}',
        createdAt: new Date(),
      },
      {
        id: 11,
        hostId: 1,
        title: "Wild Hog Thermal Hunt - Night Operations",
        description: "Exciting night hog hunting using thermal imaging equipment on our 1,200-acre ranch. High success rate with experienced guides who know hog patterns and movement. All thermal equipment provided.",
        category: "small-game",
        location: "East Texas Piney Woods",
        state: "TX",
        latitude: "31.6044",
        longitude: "-94.6544",
        pricePerDay: "275.00",
        pricingModel: "per_guest",
        maxGuests: 6,
        images: [
          "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1520637836862-4d197d17c55a?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop",
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop"
        ],
        amenities: ["Thermal imaging scopes", "Professional guides", "Night hunting blinds", "Hot coffee service", "Processing assistance"],
        rules: ["No bag limit on hogs", "Safety briefing mandatory", "Follow guide instructions"],
        customizableOptions: ["Meat processing ($50/hog)", "Extended hunt package ($100/4hrs)", "Premium thermal scope ($75)", "Multiple hog limit ($25/additional)"],
        addOns: ["Breakfast package (+$25)", "Professional processing (+$75)", "Guided tracking course (+$50)"],
        availableGame: ["Wild Hog", "Feral Pig"],
        hostOptions: ["Thermal equipment", "Tracking guidance", "Shot placement", "Field dressing"],
        isActive: true,
        featured: false,
        rating: "4.7",
        reviewCount: 14,
        timeSlots: ["5:30 AM", "6:30 AM", "7:30 AM"],
        blockedDates: [],
        seasonalAvailability: '{"spring":{"available":true,"notes":""},"summer":{"available":true,"notes":""},"fall":{"available":true,"notes":""},"winter":{"available":false,"notes":""}}',
        createdAt: new Date(),
      },
    ];

    sampleListings.forEach(listing => {
      this.listings.set(listing.id, listing);
      this.currentListingId = Math.max(this.currentListingId, listing.id + 1);
    });

    // Sample resource providers
    const sampleProviders = [
      {
        id: 1,
        ownerId: 1,
        businessName: "Hill Country Feed & Supply",
        category: "feed_store",
        description: "Complete feed store serving hunters and ranchers with premium deer corn, protein pellets, and hunting supplies.",
        location: "Austin",
        state: "TX",
        latitude: "30.2672",
        longitude: "-97.7431",
        phone: "(512) 555-0123",
        email: "info@hillcountryfeed.com",
        website: "www.hillcountryfeed.com",
        hours: ["Mon-Fri: 7AM-6PM", "Sat: 7AM-5PM", "Sun: 9AM-4PM"],
        services: ["Deer Corn", "Protein Pellets", "Mineral Supplements", "Feed Delivery", "Bulk Orders"],
        pricing: ["Deer Corn: $8/50lb bag", "Protein Pellets: $18/50lb bag", "Delivery: $25 within 20 miles"],
        images: [],
        specialties: ["Wildlife Feed", "Ranch Supplies", "Hunting Equipment"],
        isActive: true,
        featured: true,
        rating: "4.7",
        reviewCount: 89,
        createdAt: new Date(),
      },
      {
        id: 2,
        ownerId: 2,
        businessName: "Master's Taxidermy Studio",
        category: "taxidermist",
        description: "Award-winning taxidermy services specializing in whitetail deer, elk, and trophy fish. Over 25 years of experience creating lifelike mounts.",
        location: "San Antonio",
        state: "TX",
        latitude: "29.4241",
        longitude: "-98.4936",
        phone: "(210) 555-0456",
        email: "contact@masterstaxidermy.com",
        website: "www.masterstaxidermy.com",
        hours: ["Mon-Fri: 8AM-5PM", "Sat: 9AM-3PM", "Closed Sunday"],
        services: ["Full Body Mounts", "Shoulder Mounts", "European Mounts", "Fish Mounts", "Rush Service"],
        pricing: ["Whitetail Shoulder Mount: $450", "European Mount: $125", "Rush Service: +50%"],
        images: [],
        specialties: ["Big Game Specialist", "Competition Quality", "Custom Poses", "Restoration Expert"],
        isActive: true,
        featured: false,
        rating: "4.9",
        reviewCount: 156,
        createdAt: new Date(),
      },
      {
        id: 3,
        ownerId: 3,
        businessName: "Texas Wild Game Processing",
        category: "meat_processor",
        description: "USDA certified wild game processing facility. Custom cuts, sausages, and jerky. Family owned and operated since 1985.",
        location: "Houston",
        state: "TX", 
        latitude: "29.7604",
        longitude: "-95.3698",
        phone: "(713) 555-0789",
        email: "orders@txwildgame.com",
        website: "www.texaswildgameprocessing.com",
        hours: ["Mon-Sat: 6AM-6PM", "Sun: 8AM-4PM"],
        services: ["Custom Butchering", "Sausage Making", "Jerky Production", "Vacuum Packaging", "Smoking"],
        pricing: ["Processing: $1.25/lb", "Summer Sausage: $4.50/lb", "Jerky: $18/lb"],
        images: [],
        specialties: ["USDA Certified", "Custom Sausages", "Quick Turnaround", "Wild Game Specialist"],
        isActive: true,
        featured: true,
        rating: "4.6",
        reviewCount: 203,
        createdAt: new Date(),
      }
    ];

    sampleProviders.forEach(provider => {
      this.resourceProviders.set(provider.id, provider);
      this.currentResourceProviderId = Math.max(this.currentResourceProviderId, provider.id + 1);
    });

    // Create sample carousel videos
    const sampleVideos: CarouselVideo[] = [
      {
        id: 1,
        title: "Epic Whitetail Hunt in Texas",
        description: "Experience the thrill of hunting trophy whitetail deer in the heart of Texas hill country.",
        filename: "whitetail-hunt.mp4",
        src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        order: 1,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 2,
        title: "Fly Fishing Paradise",
        description: "Cast your line in pristine mountain streams and discover world-class trout fishing.",
        filename: "fly-fishing.mp4",
        src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
        order: 2,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 3,
        title: "Duck Hunting at Dawn",
        description: "Join us for an unforgettable waterfowl hunting experience in Louisiana wetlands.",
        filename: "duck-hunting.mp4",
        src: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        order: 3,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    sampleVideos.forEach(video => {
      this.carouselVideos.set(video.id, video);
      this.currentCarouselVideoId = Math.max(this.currentCarouselVideoId, video.id + 1);
    });
  }

  // Admin methods
  async getAdminStats(): Promise<any> {
    const users = Array.from(this.users.values());
    const listings = Array.from(this.listings.values());
    const bookings = Array.from(this.bookings.values());
    
    const totalRevenue = bookings
      .filter(b => b.status === "confirmed")
      .reduce((sum, b) => sum + parseFloat(b.totalPrice) * 0.15, 0); // 15% platform fee

    return {
      totalUsers: users.length,
      totalHosts: users.filter(u => u.isHost).length,
      totalGuests: users.filter(u => !u.isHost).length,
      totalListings: listings.length,
      totalBookings: bookings.length,
      totalRevenue,
      activeUsers: users.filter(u => !u.isBanned).length,
      bannedUsers: users.filter(u => u.isBanned).length,
    };
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values()).sort((a, b) => a.id - b.id);
  }

  async getAllListings(): Promise<Listing[]> {
    return Array.from(this.listings.values()).sort((a, b) => a.id - b.id);
  }

  async getAllBookings(): Promise<Booking[]> {
    return Array.from(this.bookings.values()).sort((a, b) => a.id - b.id);
  }

  async banUser(userId: number, reason: string): Promise<boolean> {
    const user = this.users.get(userId);
    if (!user) return false;
    
    const updatedUser = {
      ...user,
      isBanned: true,
      banReason: reason,
      bannedAt: new Date(),
    };
    
    this.users.set(userId, updatedUser);
    return true;
  }

  async unbanUser(userId: number): Promise<boolean> {
    const user = this.users.get(userId);
    if (!user) return false;
    
    const updatedUser = {
      ...user,
      isBanned: false,
      banReason: null,
      bannedAt: null,
    };
    
    this.users.set(userId, updatedUser);
    return true;
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async getUserBySocialId(provider: 'google' | 'facebook' | 'instagram', socialId: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => {
      if (provider === 'google') return user.googleId === socialId;
      if (provider === 'facebook') return user.facebookId === socialId;
      if (provider === 'instagram') return user.instagramId === socialId;
      return false;
    });
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = {
      ...insertUser,
      id,
      rating: "0",
      reviewCount: 0,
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

  // Listing methods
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
          listing.location.toLowerCase().includes(filters.location!.toLowerCase())
        );
      }
      if (filters.state) {
        listings = listings.filter(listing => listing.state === filters.state);
      }
      if (filters.minPrice) {
        listings = listings.filter(listing => parseFloat(listing.pricePerDay) >= filters.minPrice!);
      }
      if (filters.maxPrice) {
        listings = listings.filter(listing => parseFloat(listing.pricePerDay) <= filters.maxPrice!);
      }
      if (filters.featured !== undefined) {
        listings = listings.filter(listing => listing.featured === filters.featured);
      }
    }

    return listings.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getListingsByHost(hostId: number): Promise<Listing[]> {
    return Array.from(this.listings.values()).filter(listing => listing.hostId === hostId);
  }

  async createListing(insertListing: InsertListing): Promise<Listing> {
    const id = this.currentListingId++;
    const listing: Listing = {
      ...insertListing,
      id,
      rating: "0",
      reviewCount: 0,
      createdAt: new Date(),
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

  // Booking methods
  async getBooking(id: number): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async getBookingsByGuest(guestId: number): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(booking => booking.guestId === guestId);
  }

  async getBookingsByHost(hostId: number): Promise<Booking[]> {
    const bookings: Booking[] = [];
    for (const booking of this.bookings.values()) {
      const listing = this.listings.get(booking.listingId);
      if (listing && listing.hostId === hostId) {
        bookings.push(booking);
      }
    }
    return bookings;
  }

  async getBookingsByListing(listingId: number): Promise<Booking[]> {
    return Array.from(this.bookings.values()).filter(booking => booking.listingId === listingId);
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = this.currentBookingId++;
    const booking: Booking = {
      ...insertBooking,
      id,
      createdAt: new Date(),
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

  // Review methods
  async getReview(id: number): Promise<Review | undefined> {
    return this.reviews.get(id);
  }

  async getReviewsByListing(listingId: number): Promise<Review[]> {
    const reviews: Review[] = [];
    for (const review of this.reviews.values()) {
      const booking = this.bookings.get(review.bookingId);
      if (booking && booking.listingId === listingId) {
        reviews.push(review);
      }
    }
    return reviews;
  }

  async getReviewsByUser(userId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(review => review.revieweeId === userId);
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = this.currentReviewId++;
    const review: Review = {
      ...insertReview,
      id,
      createdAt: new Date(),
    };
    this.reviews.set(id, review);
    return review;
  }

  // Message methods
  async getMessage(id: number): Promise<Message | undefined> {
    return this.messages.get(id);
  }

  async getMessagesBetweenUsers(userId1: number, userId2: number): Promise<Message[]> {
    return Array.from(this.messages.values()).filter(message =>
      (message.senderId === userId1 && message.receiverId === userId2) ||
      (message.senderId === userId2 && message.receiverId === userId1)
    ).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async getConversations(userId: number): Promise<Message[]> {
    const userMessages = Array.from(this.messages.values()).filter(message =>
      message.senderId === userId || message.receiverId === userId
    );

    // Get the latest message for each unique conversation
    const conversations = new Map<string, Message>();
    
    userMessages.forEach(message => {
      const otherUserId = message.senderId === userId ? message.receiverId : message.senderId;
      const conversationKey = [userId, otherUserId].sort().join('-');
      
      const existing = conversations.get(conversationKey);
      if (!existing || message.createdAt > existing.createdAt) {
        conversations.set(conversationKey, message);
      }
    });

    return Array.from(conversations.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = this.currentMessageId++;
    const message: Message = {
      ...insertMessage,
      id,
      createdAt: new Date(),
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

  // Resource Provider methods
  async getResourceProvider(id: number): Promise<ResourceProvider | undefined> {
    return this.resourceProviders.get(id);
  }

  async getResourceProviders(filters?: {
    category?: string;
    location?: string;
    state?: string;
    featured?: boolean;
  }): Promise<ResourceProvider[]> {
    let providers = Array.from(this.resourceProviders.values());
    
    if (filters?.category) {
      providers = providers.filter(p => p.category === filters.category);
    }
    if (filters?.location) {
      providers = providers.filter(p => p.location.toLowerCase().includes(filters.location!.toLowerCase()));
    }
    if (filters?.state) {
      providers = providers.filter(p => p.state === filters.state);
    }
    if (filters?.featured !== undefined) {
      providers = providers.filter(p => p.featured === filters.featured);
    }
    
    return providers.filter(p => p.isActive);
  }

  async getResourceProvidersByOwner(ownerId: number): Promise<ResourceProvider[]> {
    return Array.from(this.resourceProviders.values()).filter(p => p.ownerId === ownerId);
  }

  async createResourceProvider(insertProvider: InsertResourceProvider): Promise<ResourceProvider> {
    const id = this.currentResourceProviderId++;
    const provider: ResourceProvider = {
      ...insertProvider,
      id,
      rating: "4.5",
      reviewCount: 0,
      isActive: true,
      featured: false,
      createdAt: new Date(),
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

  // Carousel Video methods
  async getCarouselVideos(): Promise<CarouselVideo[]> {
    return Array.from(this.carouselVideos.values()).sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async createCarouselVideo(insertVideo: InsertCarouselVideo): Promise<CarouselVideo> {
    const video: CarouselVideo = {
      id: this.currentCarouselVideoId++,
      ...insertVideo,
      createdAt: new Date(),
    };
    this.carouselVideos.set(video.id, video);
    return video;
  }

  async updateCarouselVideo(id: number, updates: Partial<CarouselVideo>): Promise<CarouselVideo | undefined> {
    const video = this.carouselVideos.get(id);
    if (!video) return undefined;
    
    const updatedVideo = { ...video, ...updates };
    this.carouselVideos.set(id, updatedVideo);
    return updatedVideo;
  }

  async deleteCarouselVideo(id: number): Promise<boolean> {
    return this.carouselVideos.delete(id);
  }
}

export const storage = new MemStorage();
