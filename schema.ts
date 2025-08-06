import { pgTable, text, serial, integer, boolean, timestamp, decimal, uuid } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").default(""),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  bio: text("bio"),
  isHost: boolean("is_host").default(false),
  profileImage: text("profile_image"),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  googleId: text("google_id"),
  facebookId: text("facebook_id"),
  instagramId: text("instagram_id"),
  isBanned: boolean("is_banned").default(false),
  banReason: text("ban_reason"),
  bannedAt: timestamp("banned_at"),
  isAdmin: boolean("is_admin").default(false),
});

export const listings = pgTable("listings", {
  id: serial("id").primaryKey(),
  uuid: uuid("uuid").defaultRandom().notNull().unique(),
  hostId: integer("host_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // 'hunting', 'fishing', 'predator-hunts', 'bird-hunting', 'photography'
  location: text("location").notNull(),
  state: text("state").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  pricePerDay: decimal("price_per_day", { precision: 10, scale: 2 }).notNull(),
  pricingModel: text("pricing_model").notNull().default("per_guest"), // 'per_guest' or 'flat_rate'
  maxGuests: integer("max_guests").notNull(),
  images: text("images").array().default([]),
  amenities: text("amenities").array().default([]),
  rules: text("rules").array().default([]),
  availableGame: text("available_game").array().default([]), // whitetail deer, elk, turkey, etc.
  hostOptions: text("host_options").array().default([]), // airport pickup, scouting, etc.
  addOns: text("add_ons").array().default([]), // JSON strings of {name, price} objects
  customizableOptions: text("customizable_options").array().default([]), // JSON strings of {name, price} objects
  timeSlots: text("time_slots").array().default([]), // For fishing experiences
  blockedDates: text("blocked_dates").array().default([]), // ISO date strings
  seasonalAvailability: text("seasonal_availability").default('{"spring":{"available":true,"notes":""},"summer":{"available":true,"notes":""},"fall":{"available":true,"notes":""},"winter":{"available":true,"notes":""}}'),
  isActive: boolean("is_active").default(true),
  featured: boolean("featured").default(false),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  listingId: integer("listing_id").notNull(),
  guestId: integer("guest_id").notNull(),
  checkIn: timestamp("check_in").notNull(),
  checkOut: timestamp("check_out").notNull(),
  guests: integer("guests").notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // 'pending', 'confirmed', 'cancelled', 'completed'
  specialRequests: text("special_requests"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  bookingId: integer("booking_id").notNull(),
  reviewerId: integer("reviewer_id").notNull(),
  revieweeId: integer("reviewee_id").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderId: integer("sender_id").notNull(),
  receiverId: integer("receiver_id").notNull(),
  listingId: integer("listing_id"),
  content: text("content").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const resourceProviders = pgTable("resource_providers", {
  id: serial("id").primaryKey(),
  ownerId: integer("owner_id").notNull(),
  businessName: text("business_name").notNull(),
  category: text("category").notNull(), // 'feed_store', 'taxidermist', 'meat_processor'
  description: text("description").notNull(),
  location: text("location").notNull(),
  state: text("state").notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  hours: text("hours").array().default([]), // operating hours
  services: text("services").array().default([]), // specific services offered
  pricing: text("pricing").array().default([]), // pricing information
  images: text("images").array().default([]),
  specialties: text("specialties").array().default([]), // e.g., "European mounts", "Venison processing", "Trophy care"
  isActive: boolean("is_active").default(true),
  featured: boolean("featured").default(false),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const carouselVideos = pgTable("carousel_videos", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  filename: text("filename").notNull(),
  src: text("src").notNull(),
  order: integer("order").default(0),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  rating: true,
  reviewCount: true,
});

export const insertListingSchema = createInsertSchema(listings).omit({
  id: true,
  rating: true,
  reviewCount: true,
  createdAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertResourceProviderSchema = createInsertSchema(resourceProviders).omit({
  id: true,
  rating: true,
  reviewCount: true,
  createdAt: true,
});

export const insertCarouselVideoSchema = createInsertSchema(carouselVideos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Listing = typeof listings.$inferSelect;
export type InsertListing = z.infer<typeof insertListingSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type ResourceProvider = typeof resourceProviders.$inferSelect;
export type InsertResourceProvider = z.infer<typeof insertResourceProviderSchema>;
export type CarouselVideo = typeof carouselVideos.$inferSelect;
export type InsertCarouselVideo = z.infer<typeof insertCarouselVideoSchema>;
