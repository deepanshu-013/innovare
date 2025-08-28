import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const events = pgTable("events", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  date: timestamp("date").notNull(),
  location: text("location").notNull(),
  tags: text("tags").array(),
  imageUrl: text("image_url"),
  featured: integer("featured").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const teamMembers = pgTable("team_members", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const galleryImages = pgTable("gallery_images", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  imageUrl: text("image_url").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const admins = pgTable("admins", {
  id: varchar("id").primaryKey(),
  username: varchar("username").notNull().unique(),
  password: varchar("password").notNull(),
  email: varchar("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const registrations = pgTable("registrations", {
  id: varchar("id").primaryKey(),
  eventId: varchar("event_id").notNull(),
  name: text("name").notNull(),
  email: varchar("email").notNull(),
  phone: varchar("phone"),
  status: varchar("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const aboutContent = pgTable("about_content", {
  id: varchar("id").primaryKey(),
  section: varchar("section").notNull().unique(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// New tables for role-based system and community features
export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  username: varchar("username").notNull().unique(),
  email: varchar("email").notNull().unique(),
  password: varchar("password"),
  role: varchar("role").notNull().default("user"),
  isApproved: boolean("is_approved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const polls = pgTable("polls", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  options: text("options").array().notNull(),
  createdBy: varchar("created_by").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const pollResponses = pgTable("poll_responses", {
  id: varchar("id").primaryKey(),
  pollId: varchar("poll_id").notNull(),
  userId: varchar("user_id").notNull(),
  username: varchar("username").notNull(),
  selectedOption: integer("selected_option").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const announcements = pgTable("announcements", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdBy: varchar("created_by").notNull(),
  isImportant: boolean("is_important").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const announcementReplies = pgTable("announcement_replies", {
  id: varchar("id").primaryKey(),
  announcementId: varchar("announcement_id").notNull(),
  userId: varchar("user_id").notNull(),
  username: varchar("username").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const courseLibrary = pgTable("course_library", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  courseUrl: text("course_url").notNull(),
  createdBy: varchar("created_by").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// NEW: TechFest Events Table
export const techfestEvents = pgTable("techfest_events", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  rules: text("rules").array(),
  prizes: text("prizes").array(),
  maxTeamSize: integer("max_team_size").default(1),
  isTeamEvent: boolean("is_team_event").default(false),
  registrationFee: integer("registration_fee").default(0),
  isActive: boolean("is_active").default(true),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// UPDATED: TechFest Registrations Table with better structure
export const techfestRegistrations = pgTable("techfest_registrations", {
  id: text("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  college: text("college").notNull(),
  year: text("year").notNull(),
  branch: text("branch").notNull(),
  events: text("events").array().notNull(),
  teamLeaderName: text("team_leader_name"),
  teamMembers: text("team_members"),
  totalFee: integer("total_fee").default(0),
  paymentStatus: text("payment_status").$type<"pending" | "completed" | "failed">().default("pending"),
  status: text("status").$type<"pending" | "confirmed" | "cancelled">().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type TechfestEvent = typeof techfestEvents.$inferSelect;
export type InsertTechfestEvent = typeof techfestEvents.$inferInsert;
export type TechfestRegistration = typeof techfestRegistrations.$inferSelect;
export type InsertTechfestRegistration = typeof techfestRegistrations.$inferInsert;

// Validation schemas
export const insertTechfestEventSchema = createInsertSchema(techfestEvents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTechfestRegistrationSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  college: z.string().min(1, "College is required"),
  year: z.string().min(1, "Year is required"),
  branch: z.string().min(1, "Branch is required"),
  events: z.array(z.string()).min(1, "At least one event must be selected"),
  teamLeaderName: z.string().optional(),
  teamMembers: z.string().optional(),
});

// Existing schemas remain the same...
export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});

export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({
  id: true,
  createdAt: true,
});

export const insertGalleryImageSchema = createInsertSchema(galleryImages).omit({
  id: true,
  createdAt: true,
});

export const insertAdminSchema = createInsertSchema(admins).omit({
  id: true,
  createdAt: true,
});

export const insertRegistrationSchema = createInsertSchema(registrations).omit({
  id: true,
  createdAt: true,
});

export const insertAboutContentSchema = createInsertSchema(aboutContent).omit({
  id: true,
  updatedAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPollSchema = createInsertSchema(polls).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPollResponseSchema = createInsertSchema(pollResponses).omit({
  id: true,
  createdAt: true,
});

export const insertAnnouncementSchema = createInsertSchema(announcements).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAnnouncementReplySchema = createInsertSchema(announcementReplies).omit({
  id: true,
  createdAt: true,
});

export const insertCourseLibrarySchema = createInsertSchema(courseLibrary).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Type exports
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export type TeamMember = typeof teamMembers.$inferSelect;
export type InsertTeamMember = z.infer<typeof insertTeamMemberSchema>;

export type GalleryImage = typeof galleryImages.$inferSelect;
export type InsertGalleryImage = z.infer<typeof insertGalleryImageSchema>;

export type Admin = typeof admins.$inferSelect;
export type InsertAdmin = z.infer<typeof insertAdminSchema>;

export type Registration = typeof registrations.$inferSelect;
export type InsertRegistration = z.infer<typeof insertRegistrationSchema>;

export type AboutContent = typeof aboutContent.$inferSelect;
export type InsertAboutContent = z.infer<typeof insertAboutContentSchema>;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Poll = typeof polls.$inferSelect;
export type InsertPoll = z.infer<typeof insertPollSchema>;

export type PollResponse = typeof pollResponses.$inferSelect;
export type InsertPollResponse = z.infer<typeof insertPollResponseSchema>;

export type Announcement = typeof announcements.$inferSelect;
export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;

export type AnnouncementReply = typeof announcementReplies.$inferSelect;
export type InsertAnnouncementReply = z.infer<typeof insertAnnouncementReplySchema>;

export type CourseLibrary = typeof courseLibrary.$inferSelect;
export type InsertCourseLibrary = z.infer<typeof insertCourseLibrarySchema>;