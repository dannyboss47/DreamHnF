import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertListingSchema, insertBookingSchema, insertReviewSchema, insertMessageSchema, insertResourceProviderSchema, insertCarouselVideoSchema } from "@shared/schema";
import { z } from "zod";
import passport from "./auth";
import session from "express-session";
import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2023-10-16",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(session({
    secret: process.env.SESSION_SECRET || 'dreamhnf-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
  }));

  // Passport middleware
  app.use(passport.initialize());
  app.use(passport.session());

  // Social Authentication Routes
  
  // Google OAuth
  app.get('/api/auth/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
  app.get('/api/auth/google/callback', 
    passport.authenticate('google', { failureRedirect: '/auth' }),
    (req, res) => {
      res.redirect('/dashboard');
    }
  );

  // Facebook OAuth
  app.get('/api/auth/facebook', passport.authenticate('facebook', { scope: ['email'] }));
  app.get('/api/auth/facebook/callback',
    passport.authenticate('facebook', { failureRedirect: '/auth' }),
    (req, res) => {
      res.redirect('/dashboard');
    }
  );

  // Instagram OAuth
  app.get('/api/auth/instagram', passport.authenticate('instagram'));
  app.get('/api/auth/instagram/callback',
    passport.authenticate('instagram', { failureRedirect: '/auth' }),
    (req, res) => {
      res.redirect('/dashboard');
    }
  );
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists" });
      }

      const existingUsername = await storage.getUserByUsername(userData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      const user = await storage.createUser(userData);
      const { password, ...userWithoutPassword } = user;
      
      // Set user session
      (req.session as any).userId = user.id;
      
      res.json({
        ...userWithoutPassword,
        redirectTo: user.isHost ? '/host-dashboard' : '/dashboard'
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid user data", error });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const { password: _, ...userWithoutPassword } = user;
      
      // Set user session
      (req.session as any).userId = user.id;
      
      res.json({
        ...userWithoutPassword,
        redirectTo: user.isHost ? '/host-dashboard' : '/dashboard'
      });
    } catch (error) {
      res.status(400).json({ message: "Login failed", error });
    }
  });

  app.post("/api/auth/become-host", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      if (user.isHost) {
        return res.status(400).json({ message: "User is already a host" });
      }

      // Update user to become a host
      const updatedUser = await storage.updateUser(userId, { isHost: true });
      const { password, ...userWithoutPassword } = updatedUser || user;
      
      res.json({
        ...userWithoutPassword,
        message: "Successfully became a host!",
        redirectTo: '/host-dashboard'
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to become host", error });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => {
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    const userId = (req.session as any)?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { password, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  });

  // Listing routes
  app.get("/api/listings", async (req, res) => {
    try {
      const { category, location, state, minPrice, maxPrice, featured, limit } = req.query;
      
      const filters: any = {};
      if (category) filters.category = category as string;
      if (location) filters.location = location as string;
      if (state) filters.state = state as string;
      if (minPrice) filters.minPrice = parseFloat(minPrice as string);
      if (maxPrice) filters.maxPrice = parseFloat(maxPrice as string);
      if (featured) filters.featured = featured === 'true';

      let listings = await storage.getListings(filters);
      
      // Apply limit if specified (for featured adventures weekly rotation)
      if (limit) {
        const limitNumber = parseInt(limit as string);
        if (!isNaN(limitNumber) && limitNumber > 0) {
          listings = listings.slice(0, limitNumber);
        }
      }
      
      // Add host information
      const listingsWithHosts = await Promise.all(
        listings.map(async (listing) => {
          const host = await storage.getUser(listing.hostId);
          return {
            ...listing,
            host: host ? {
              id: host.id,
              firstName: host.firstName,
              lastName: host.lastName,
              rating: host.rating,
              reviewCount: host.reviewCount,
              profileImage: host.profileImage,
            } : null,
          };
        })
      );

      res.json(listingsWithHosts);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch listings", error });
    }
  });

  app.get("/api/listings/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const listing = await storage.getListing(id);
      
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }

      // Add host information
      const host = await storage.getUser(listing.hostId);
      const reviews = await storage.getReviewsByListing(id);
      
      // Add reviewer information to reviews
      const reviewsWithUsers = await Promise.all(
        reviews.map(async (review) => {
          const reviewer = await storage.getUser(review.reviewerId);
          return {
            ...review,
            reviewer: reviewer ? {
              id: reviewer.id,
              firstName: reviewer.firstName,
              lastName: reviewer.lastName,
              profileImage: reviewer.profileImage,
            } : null,
          };
        })
      );

      res.json({
        ...listing,
        host: host ? {
          id: host.id,
          firstName: host.firstName,
          lastName: host.lastName,
          rating: host.rating,
          reviewCount: host.reviewCount,
          profileImage: host.profileImage,
          bio: host.bio,
        } : null,
        reviews: reviewsWithUsers,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch listing", error });
    }
  });

  // Get listing availability (blocked dates and booked dates)
  app.get("/api/listings/:id/availability", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const listing = await storage.getListing(id);
      
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }

      // Get blocked dates from listing (convert from host's blocked dates)
      const blockedDates = listing.blockedDates || [];
      
      // Get existing bookings for this listing
      const bookings = await storage.getBookingsByListing(id);
      const bookedDates: string[] = [];
      
      // Convert booking date ranges to individual dates
      bookings.forEach(booking => {
        if (booking.status === 'confirmed' || booking.status === 'pending') {
          const startDate = new Date(booking.checkIn);
          const endDate = new Date(booking.checkOut);
          
          // Add all dates in the booking range
          for (let d = new Date(startDate); d < endDate; d.setDate(d.getDate() + 1)) {
            bookedDates.push(d.toISOString().split('T')[0]);
          }
        }
      });

      res.json({
        blockedDates: blockedDates,
        bookedDates: bookedDates,
        listingId: id
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch availability", error });
    }
  });

  app.post("/api/listings", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const listingData = insertListingSchema.parse({
        ...req.body,
        hostId: userId,
      });

      const listing = await storage.createListing(listingData);
      res.json(listing);
    } catch (error) {
      res.status(400).json({ message: "Invalid listing data", error });
    }
  });

  app.put("/api/listings/:id", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const id = parseInt(req.params.id);
      const listing = await storage.getListing(id);
      
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }

      if (listing.hostId !== userId) {
        return res.status(403).json({ message: "Not authorized to edit this listing" });
      }

      const updates = req.body;
      const updatedListing = await storage.updateListing(id, updates);
      res.json(updatedListing);
    } catch (error) {
      res.status(400).json({ message: "Failed to update listing", error });
    }
  });

  app.delete("/api/listings/:id", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const id = parseInt(req.params.id);
      const listing = await storage.getListing(id);
      
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }

      if (listing.hostId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this listing" });
      }

      await storage.deleteListing(id);
      res.json({ message: "Listing deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete listing", error });
    }
  });

  // Host dashboard routes
  app.get("/api/host/listings", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const listings = await storage.getListingsByHost(userId);
      
      // Add booking counts and earnings
      const listingsWithStats = await Promise.all(
        listings.map(async (listing) => {
          const bookings = await storage.getBookingsByListing(listing.id);
          const thisMonthBookings = bookings.filter(booking => {
            const bookingDate = new Date(booking.createdAt);
            const now = new Date();
            return bookingDate.getMonth() === now.getMonth() && bookingDate.getFullYear() === now.getFullYear();
          });
          
          const monthlyEarnings = thisMonthBookings.reduce((sum, booking) => {
            return sum + parseFloat(booking.totalPrice);
          }, 0);

          return {
            ...listing,
            bookingCount: bookings.length,
            thisMonthBookings: thisMonthBookings.length,
            monthlyEarnings: monthlyEarnings.toFixed(2),
          };
        })
      );

      res.json(listingsWithStats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch host listings", error });
    }
  });

  app.get("/api/host/bookings", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const bookings = await storage.getBookingsByHost(userId);
      
      // Add guest and listing information
      const bookingsWithDetails = await Promise.all(
        bookings.map(async (booking) => {
          const guest = await storage.getUser(booking.guestId);
          const listing = await storage.getListing(booking.listingId);
          
          return {
            ...booking,
            guest: guest ? {
              id: guest.id,
              firstName: guest.firstName,
              lastName: guest.lastName,
              email: guest.email,
              phone: guest.phone,
            } : null,
            listing: listing ? {
              id: listing.id,
              title: listing.title,
              location: listing.location,
            } : null,
          };
        })
      );

      res.json(bookingsWithDetails);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch host bookings", error });
    }
  });

  app.get("/api/host/earnings", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const bookings = await storage.getBookingsByHost(userId);
      
      // Calculate earnings data
      const now = new Date();
      const thisMonth = bookings.filter(booking => {
        const bookingDate = new Date(booking.createdAt);
        return bookingDate.getMonth() === now.getMonth() && 
               bookingDate.getFullYear() === now.getFullYear() &&
               booking.status === 'completed';
      });

      const lastMonth = bookings.filter(booking => {
        const bookingDate = new Date(booking.createdAt);
        const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return bookingDate.getMonth() === lastMonthDate.getMonth() && 
               bookingDate.getFullYear() === lastMonthDate.getFullYear() &&
               booking.status === 'completed';
      });

      const totalEarnings = bookings
        .filter(b => b.status === 'completed')
        .reduce((sum, booking) => sum + parseFloat(booking.totalPrice) * 0.85, 0); // Host gets 85%

      const monthlyEarnings = thisMonth
        .reduce((sum, booking) => sum + parseFloat(booking.totalPrice) * 0.85, 0);

      const lastMonthEarnings = lastMonth
        .reduce((sum, booking) => sum + parseFloat(booking.totalPrice) * 0.85, 0);

      const pendingPayouts = bookings
        .filter(b => b.status === 'confirmed')
        .reduce((sum, booking) => sum + parseFloat(booking.totalPrice) * 0.85, 0);

      const totalBookings = bookings.filter(b => b.status === 'completed').length;
      
      const averageBookingValue = totalBookings > 0 ? totalEarnings / totalBookings : 0;

      const earningsGrowth = lastMonthEarnings > 0 
        ? ((monthlyEarnings - lastMonthEarnings) / lastMonthEarnings) * 100 
        : 0;

      const earningsData = {
        totalEarnings: Math.round(totalEarnings),
        monthlyEarnings: Math.round(monthlyEarnings),
        pendingPayouts: Math.round(pendingPayouts),
        totalBookings,
        averageBookingValue: Math.round(averageBookingValue),
        earningsGrowth: Math.round(earningsGrowth * 10) / 10 // Round to 1 decimal
      };

      res.json(earningsData);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch host earnings", error });
    }
  });

  // Booking routes
  app.post("/api/bookings", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const bookingData = insertBookingSchema.parse({
        ...req.body,
        guestId: userId,
      });

      // Check if listing exists
      const listing = await storage.getListing(bookingData.listingId);
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }

      // Check for conflicts with existing bookings
      const existingBookings = await storage.getBookingsByListing(bookingData.listingId);
      const checkIn = new Date(bookingData.checkIn);
      const checkOut = new Date(bookingData.checkOut);

      const hasConflict = existingBookings.some(booking => {
        if (booking.status === 'cancelled') return false;
        
        const bookingCheckIn = new Date(booking.checkIn);
        const bookingCheckOut = new Date(booking.checkOut);
        
        return (checkIn < bookingCheckOut && checkOut > bookingCheckIn);
      });

      if (hasConflict) {
        return res.status(400).json({ message: "Dates are not available" });
      }

      const booking = await storage.createBooking(bookingData);
      res.json(booking);
    } catch (error) {
      res.status(400).json({ message: "Invalid booking data", error });
    }
  });

  app.get("/api/bookings", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const bookings = await storage.getBookingsByGuest(userId);
      
      // Add listing information
      const bookingsWithListings = await Promise.all(
        bookings.map(async (booking) => {
          const listing = await storage.getListing(booking.listingId);
          const host = listing ? await storage.getUser(listing.hostId) : null;
          
          return {
            ...booking,
            listing: listing ? {
              id: listing.id,
              title: listing.title,
              location: listing.location,
              images: listing.images,
            } : null,
            host: host ? {
              id: host.id,
              firstName: host.firstName,
              lastName: host.lastName,
              phone: host.phone,
            } : null,
          };
        })
      );

      res.json(bookingsWithListings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch bookings", error });
    }
  });

  // Get bookings for a specific listing (for availability checking)
  app.get("/api/bookings/listing/:listingId", async (req, res) => {
    try {
      const listingId = parseInt(req.params.listingId);
      const bookings = await storage.getBookingsByListing(listingId);
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch listing bookings", error });
    }
  });

  app.put("/api/bookings/:id", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const id = parseInt(req.params.id);
      const booking = await storage.getBooking(id);
      
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      // Check if user is the guest or the host
      const listing = await storage.getListing(booking.listingId);
      if (booking.guestId !== userId && listing?.hostId !== userId) {
        return res.status(403).json({ message: "Not authorized to modify this booking" });
      }

      const updates = req.body;
      const updatedBooking = await storage.updateBooking(id, updates);
      res.json(updatedBooking);
    } catch (error) {
      res.status(400).json({ message: "Failed to update booking", error });
    }
  });

  // Stripe payment routes
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const { amount, listingId, bookingDetails } = req.body;
      
      // Validate the listing exists
      const listing = await storage.getListing(listingId);
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }

      // Create payment intent
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        metadata: {
          userId: userId.toString(),
          listingId: listingId.toString(),
          guests: bookingDetails.guests?.toString() || "1",
          checkIn: bookingDetails.checkIn || "",
          checkOut: bookingDetails.checkOut || "",
        },
      });

      res.json({ 
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id 
      });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ 
        message: "Error creating payment intent: " + error.message 
      });
    }
  });

  // Review routes
  app.post("/api/reviews", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const reviewData = insertReviewSchema.parse({
        ...req.body,
        reviewerId: userId,
      });

      // Verify the booking exists and the user is authorized to review
      const booking = await storage.getBooking(reviewData.bookingId);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      if (booking.guestId !== userId) {
        return res.status(403).json({ message: "Not authorized to review this booking" });
      }

      const review = await storage.createReview(reviewData);
      res.json(review);
    } catch (error) {
      res.status(400).json({ message: "Invalid review data", error });
    }
  });

  // Message routes
  app.get("/api/messages/conversations", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const conversations = await storage.getConversations(userId);
      
      // Add user information for each conversation
      const conversationsWithUsers = await Promise.all(
        conversations.map(async (message) => {
          const otherUserId = message.senderId === userId ? message.receiverId : message.senderId;
          const otherUser = await storage.getUser(otherUserId);
          
          return {
            ...message,
            otherUser: otherUser ? {
              id: otherUser.id,
              firstName: otherUser.firstName,
              lastName: otherUser.lastName,
              profileImage: otherUser.profileImage,
            } : null,
          };
        })
      );

      res.json(conversationsWithUsers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch conversations", error });
    }
  });

  app.get("/api/messages/:otherUserId", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const otherUserId = parseInt(req.params.otherUserId);
      const messages = await storage.getMessagesBetweenUsers(userId, otherUserId);

      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch messages", error });
    }
  });

  app.post("/api/messages", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const messageData = insertMessageSchema.parse({
        ...req.body,
        senderId: userId,
      });

      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error) {
      res.status(400).json({ message: "Invalid message data", error });
    }
  });

  // Resource Provider routes
  app.get("/api/resource-providers", async (req, res) => {
    try {
      const { category, location, state, featured } = req.query;
      
      const filters: any = {};
      if (category) filters.category = category as string;
      if (location) filters.location = location as string;
      if (state) filters.state = state as string;
      if (featured !== undefined) filters.featured = featured === 'true';

      const providers = await storage.getResourceProviders(filters);
      res.json(providers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch resource providers", error });
    }
  });

  app.get("/api/resource-providers/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const provider = await storage.getResourceProvider(id);
      
      if (!provider) {
        return res.status(404).json({ message: "Resource provider not found" });
      }

      res.json(provider);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch resource provider", error });
    }
  });

  app.post("/api/resource-providers", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const validatedData = insertResourceProviderSchema.parse({
        ...req.body,
        ownerId: userId,
      });

      const provider = await storage.createResourceProvider(validatedData);
      res.status(201).json(provider);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid resource provider data", 
          errors: error.errors 
        });
      }
      res.status(500).json({ message: "Failed to create resource provider", error });
    }
  });

  app.get("/api/resource-providers/owner/:ownerId", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      const ownerId = parseInt(req.params.ownerId);
      
      if (!userId || userId !== ownerId) {
        return res.status(401).json({ message: "Not authorized" });
      }

      const providers = await storage.getResourceProvidersByOwner(ownerId);
      res.json(providers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch resource providers", error });
    }
  });

  app.patch("/api/resource-providers/:id", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const id = parseInt(req.params.id);
      const provider = await storage.getResourceProvider(id);
      
      if (!provider) {
        return res.status(404).json({ message: "Resource provider not found" });
      }

      if (provider.ownerId !== userId) {
        return res.status(403).json({ message: "Not authorized to update this resource provider" });
      }

      const updatedProvider = await storage.updateResourceProvider(id, req.body);
      res.json(updatedProvider);
    } catch (error) {
      res.status(500).json({ message: "Failed to update resource provider", error });
    }
  });

  app.delete("/api/resource-providers/:id", async (req, res) => {
    try {
      const userId = (req.session as any)?.userId;
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const id = parseInt(req.params.id);
      const provider = await storage.getResourceProvider(id);
      
      if (!provider) {
        return res.status(404).json({ message: "Resource provider not found" });
      }

      if (provider.ownerId !== userId) {
        return res.status(403).json({ message: "Not authorized to delete this resource provider" });
      }

      const deleted = await storage.deleteResourceProvider(id);
      if (deleted) {
        res.status(204).send();
      } else {
        res.status(500).json({ message: "Failed to delete resource provider" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete resource provider", error });
    }
  });

  // Weather API endpoint
  app.get("/api/weather", async (req, res) => {
    try {
      const { lat, lon } = req.query;
      
      if (!lat || !lon) {
        return res.status(400).json({ message: "Latitude and longitude are required" });
      }

      if (!process.env.OPENWEATHER_API_KEY) {
        return res.status(500).json({ message: "Weather API key not configured" });
      }

      const weatherResponse = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${process.env.OPENWEATHER_API_KEY}&units=imperial`
      );

      if (!weatherResponse.ok) {
        throw new Error("Failed to fetch weather data");
      }

      const weatherData = await weatherResponse.json();
      
      // Process the 5-day forecast data (40 entries, 8 per day) into daily summary
      const dailyForecasts = [];
      const processedDates = new Set();
      
      // Add today's weather first if not included in forecast
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      
      for (const item of weatherData.list) {
        const forecastDate = new Date(item.dt * 1000);
        const dateStr = forecastDate.toISOString().split('T')[0];
        
        if (!processedDates.has(dateStr)) {
          processedDates.add(dateStr);
          
          // Find all forecasts for this date to get min/max temps
          const dayForecasts = weatherData.list.filter(forecast => {
            const fDate = new Date(forecast.dt * 1000);
            return fDate.toISOString().split('T')[0] === dateStr;
          });
          
          const temps = dayForecasts.map(f => f.main.temp);
          const humidity = dayForecasts.reduce((sum, f) => sum + f.main.humidity, 0) / dayForecasts.length;
          const windSpeed = dayForecasts.reduce((sum, f) => sum + f.wind.speed, 0) / dayForecasts.length;
          
          dailyForecasts.push({
            date: dateStr,
            temp_max: Math.max(...temps),
            temp_min: Math.min(...temps),
            description: item.weather[0].description,
            main: item.weather[0].main,
            humidity: Math.round(humidity),
            wind_speed: windSpeed,
            visibility: item.visibility || 10000,
            precipitation: item.rain?.['3h'] || item.snow?.['3h'] || 0
          });
        }
      }
      
      // Ensure we have at least 7 days and extend with simple projections if needed
      while (dailyForecasts.length < 7) {
        const lastDay = dailyForecasts[dailyForecasts.length - 1];
        const nextDate = new Date(lastDay.date);
        nextDate.setDate(nextDate.getDate() + 1);
        
        dailyForecasts.push({
          ...lastDay,
          date: nextDate.toISOString().split('T')[0]
        });
      }

      // Return exactly 7 days
      res.json(dailyForecasts.slice(0, 7));
    } catch (error) {
      console.error("Weather API error:", error);
      res.status(500).json({ message: "Failed to fetch weather data" });
    }
  });

  // Admin API endpoints
  app.get("/api/admin/stats", async (req, res) => {
    try {
      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  app.get("/api/admin/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/listings", async (req, res) => {
    try {
      const listings = await storage.getAllListings();
      res.json(listings);
    } catch (error) {
      console.error("Error fetching listings:", error);
      res.status(500).json({ message: "Failed to fetch listings" });
    }
  });

  app.get("/api/admin/bookings", async (req, res) => {
    try {
      const bookings = await storage.getAllBookings();
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.post("/api/admin/users/:id/ban", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      const { reason } = req.body;
      
      if (!reason) {
        return res.status(400).json({ message: "Ban reason is required" });
      }

      const success = await storage.banUser(userId, reason);
      if (!success) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ message: "User banned successfully" });
    } catch (error) {
      console.error("Error banning user:", error);
      res.status(500).json({ message: "Failed to ban user" });
    }
  });

  app.post("/api/admin/users/:id/unban", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      
      const success = await storage.unbanUser(userId);
      if (!success) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ message: "User unbanned successfully" });
    } catch (error) {
      console.error("Error unbanning user:", error);
      res.status(500).json({ message: "Failed to unban user" });
    }
  });

  app.delete("/api/admin/listings/:id", async (req, res) => {
    try {
      const listingId = parseInt(req.params.id);
      
      const success = await storage.deleteListing(listingId);
      if (!success) {
        return res.status(404).json({ message: "Listing not found" });
      }

      res.json({ message: "Listing deleted successfully" });
    } catch (error) {
      console.error("Error deleting listing:", error);
      res.status(500).json({ message: "Failed to delete listing" });
    }
  });

  // Carousel Videos API endpoints
  app.get("/api/carousel-videos", async (req, res) => {
    try {
      const videos = await storage.getCarouselVideos();
      res.json(videos);
    } catch (error) {
      console.error("Error fetching carousel videos:", error);
      res.status(500).json({ message: "Failed to fetch carousel videos" });
    }
  });

  app.post("/api/carousel-videos", async (req, res) => {
    try {
      const videoData = insertCarouselVideoSchema.parse(req.body);
      const video = await storage.createCarouselVideo(videoData);
      res.status(201).json(video);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid video data", errors: error.errors });
        return;
      }
      console.error("Error creating carousel video:", error);
      res.status(500).json({ message: "Failed to create carousel video" });
    }
  });

  app.put("/api/carousel-videos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const videoData = insertCarouselVideoSchema.partial().parse(req.body);
      const video = await storage.updateCarouselVideo(id, videoData);
      
      if (!video) {
        res.status(404).json({ message: "Video not found" });
        return;
      }
      
      res.json(video);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid video data", errors: error.errors });
        return;
      }
      console.error("Error updating carousel video:", error);
      res.status(500).json({ message: "Failed to update carousel video" });
    }
  });

  app.delete("/api/carousel-videos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteCarouselVideo(id);
      
      if (!success) {
        res.status(404).json({ message: "Video not found" });
        return;
      }
      
      res.json({ message: "Video deleted successfully" });
    } catch (error) {
      console.error("Error deleting carousel video:", error);
      res.status(500).json({ message: "Failed to delete carousel video" });
    }
  });


  const httpServer = createServer(app);
  return httpServer;
}
