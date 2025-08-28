import {
  type Event,
  type InsertEvent,
  type TeamMember,
  type InsertTeamMember,
  type GalleryImage,
  type InsertGalleryImage,
  type Admin,
  type InsertAdmin,
  type Registration,
  type InsertRegistration,
  type AboutContent,
  type InsertAboutContent,
  type User,
  type InsertUser,
  type Poll,
  type InsertPoll,
  type PollResponse,
  type InsertPollResponse,
  type Announcement,
  type InsertAnnouncement,
  type AnnouncementReply,
  type InsertAnnouncementReply,
  type CourseLibrary,
  type InsertCourseLibrary,
  type TechfestEvent,
  type InsertTechfestEvent,
  type TechfestRegistration,
  type InsertTechfestRegistration,
  events,
  teamMembers,
  galleryImages,
  admins,
  registrations,
  aboutContent,
  users,
  polls,
  pollResponses,
  announcements,
  announcementReplies,
  courseLibrary,
  techfestEvents,
  techfestRegistrations
} from "@shared/schema";

import { randomUUID } from "crypto";
import { eq, and, desc } from "drizzle-orm";

// Conditionally import database only when needed
let db: any;
let pool: any;

export interface IStorage {
  // Events
  getEvents(): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<Event>): Promise<Event | undefined>;
  deleteEvent(id: string): Promise<boolean>;

  // Team Members
  getTeamMembers(): Promise<TeamMember[]>;
  getTeamMember(id: string): Promise<TeamMember | undefined>;
  createTeamMember(member: InsertTeamMember): Promise<TeamMember>;
  updateTeamMember(id: string, member: Partial<TeamMember>): Promise<TeamMember | undefined>;
  deleteTeamMember(id: string): Promise<boolean>;

  // Gallery
  getGalleryImages(): Promise<GalleryImage[]>;
  getGalleryImage(id: string): Promise<GalleryImage | undefined>;
  createGalleryImage(image: InsertGalleryImage): Promise<GalleryImage>;
  updateGalleryImage(id: string, image: Partial<GalleryImage>): Promise<GalleryImage | undefined>;
  deleteGalleryImage(id: string): Promise<boolean>;

  // Admin Authentication
  getAdmin(id: string): Promise<Admin | undefined>;
  getAdminByUsername(username: string): Promise<Admin | undefined>;
  createAdmin(admin: InsertAdmin): Promise<Admin>;

  // Registrations
  getRegistrations(): Promise<Registration[]>;
  getRegistrationsByEvent(eventId: string): Promise<Registration[]>;
  createRegistration(registration: InsertRegistration): Promise<Registration>;
  updateRegistrationStatus(id: string, status: string): Promise<Registration | undefined>;

  // About Content
  getAboutContent(): Promise<AboutContent[]>;
  getAboutContentBySection(section: string): Promise<AboutContent | undefined>;
  updateAboutContent(section: string, content: InsertAboutContent): Promise<AboutContent>;

  // Users
  getUsers(): Promise<User[]>;
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  authenticateUser(username: string, password: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  approveUser(id: string): Promise<User | undefined>;
  bulkCreateUsers(users: Array<{ username: string; email: string; password: string }>): Promise<User[]>;

  // Polls
  getPolls(): Promise<Poll[]>;
  getPoll(id: string): Promise<Poll | undefined>;
  createPoll(poll: InsertPoll): Promise<Poll>;
  updatePoll(id: string, poll: Partial<Poll>): Promise<Poll | undefined>;
  deletePoll(id: string): Promise<boolean>;
  getPollWithResponses(id: string): Promise<{ poll: Poll; responses: PollResponse[]; totalVotes: number } | undefined>;

  // Poll Responses
  createPollResponse(response: InsertPollResponse): Promise<PollResponse>;
  getUserPollResponse(pollId: string, userId: string): Promise<PollResponse | undefined>;
  getPollResponses(pollId: string): Promise<PollResponse[]>;

  // Announcements
  getAnnouncements(): Promise<Announcement[]>;
  getAnnouncement(id: string): Promise<Announcement | undefined>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  updateAnnouncement(id: string, announcement: Partial<Announcement>): Promise<Announcement | undefined>;
  deleteAnnouncement(id: string): Promise<boolean>;

  // Announcement Replies
  createAnnouncementReply(reply: InsertAnnouncementReply): Promise<AnnouncementReply>;
  getAnnouncementReplies(announcementId: string): Promise<AnnouncementReply[]>;

  // Course Library
  getCourseLibrary(): Promise<CourseLibrary[]>;
  getCourse(id: string): Promise<CourseLibrary | undefined>;
  createCourse(course: InsertCourseLibrary): Promise<CourseLibrary>;
  updateCourse(id: string, course: Partial<CourseLibrary>): Promise<CourseLibrary | undefined>;
  deleteCourse(id: string): Promise<boolean>;

  // TechFest Events
  getTechfestEvents(): Promise<TechfestEvent[]>;
  getTechfestEvent(id: string): Promise<TechfestEvent | undefined>;
  createTechfestEvent(event: InsertTechfestEvent): Promise<TechfestEvent>;
  updateTechfestEvent(id: string, event: Partial<TechfestEvent>): Promise<TechfestEvent | undefined>;
  deleteTechfestEvent(id: string): Promise<boolean>;

  // TechFest Registrations
  getTechfestRegistrations(): Promise<TechfestRegistration[]>;
  getTechfestRegistration(id: string): Promise<TechfestRegistration | undefined>;
  createTechfestRegistration(registration: InsertTechfestRegistration): Promise<TechfestRegistration>;
  updateTechfestRegistration(id: string, registration: Partial<TechfestRegistration>): Promise<TechfestRegistration | undefined>;
  deleteTechfestRegistration(id: string): Promise<boolean>;
  getTechfestRegistrationsByEmail(email: string): Promise<TechfestRegistration[]>;

  // Initialize data
  initializeData(): Promise<void>;
}

export class MemStorage implements IStorage {
  private events: Map<string, Event> = new Map();
  private teamMembers: Map<string, TeamMember> = new Map();
  private galleryImages: Map<string, GalleryImage> = new Map();
  private admins: Map<string, Admin> = new Map();
  private registrations: Map<string, Registration> = new Map();
  private aboutContent: Map<string, AboutContent> = new Map();
  private users: Map<string, User> = new Map();
  private polls: Map<string, Poll> = new Map();
  private pollResponses: Map<string, PollResponse> = new Map();
  private announcements: Map<string, Announcement> = new Map();
  private announcementReplies: Map<string, AnnouncementReply> = new Map();
  private courseLibrary: Map<string, CourseLibrary> = new Map();
  private techfestEvents: Map<string, TechfestEvent> = new Map();
  private techfestRegistrations: Map<string, TechfestRegistration> = new Map();

  constructor() {
    // Initialize with default admin
    const defaultAdminId = randomUUID();
    const defaultAdmin: Admin = {
      id: defaultAdminId,
      username: "admin",
      password: "admin123",
      email: "admin@innovare.club",
      createdAt: new Date(),
    };
    this.admins.set(defaultAdminId, defaultAdmin);

    // Initialize default about content
    const heroContent: AboutContent = {
      id: randomUUID(),
      section: "hero",
      title: "Welcome to Innovare Technical Club",
      content: "Fostering innovation and technical excellence through collaborative learning and cutting-edge projects.",
      imageUrl: null,
      updatedAt: new Date(),
    };
    this.aboutContent.set("hero", heroContent);

    // Initialize default users
    const defaultUserId = randomUUID();
    const defaultUser: User = {
      id: defaultUserId,
      username: "demo_user",
      email: "demo@innovare.club",
      password: "password123",
      role: "user",
      isApproved: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(defaultUserId, defaultUser);

    const coordinatorId = randomUUID();
    const coordinatorUser: User = {
      id: coordinatorId,
      username: "coordinator",
      email: "coordinator@innovare.club",
      password: "password123",
      role: "coordinator",
      isApproved: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(coordinatorId, coordinatorUser);

    const deepanshuId = randomUUID();
    const deepanshuUser: User = {
      id: deepanshuId,
      username: "deepanshu",
      email: "balharadeepanshu-013@gmail.com",
      password: "admin123",
      role: "super_admin",
      isApproved: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(deepanshuId, deepanshuUser);

    // Initialize TechFest 2025 Events
    this.initializeTechfestEvents();
  }

  private initializeTechfestEvents(): void {
    const techfestEventsData = [
      {
        name: "BRAINBUZZ",
        description: "General Quiz competition testing knowledge across various domains",
        category: "Quiz",
        rules: [
          "Individual participation only",
          "Duration: 60 minutes",
          "Multiple choice questions",
          "No electronic devices allowed",
          "Negative marking applicable"
        ],
        prizes: ["₹5000", "₹3000", "₹2000"],
        maxTeamSize: 1,
        isTeamEvent: false,
        registrationFee: 50,
        imageUrl: "https://images.unsplash.com/photo-1606092195730-5d7b9af1efc5?w=800"
      },
      {
        name: "QUIZATHON",
        description: "Technical Quiz focused on programming, algorithms, and computer science",
        category: "Technical Quiz",
        rules: [
          "Individual or team of 2 allowed",
          "Duration: 90 minutes",
          "Technical questions only",
          "Calculator allowed",
          "No internet access"
        ],
        prizes: ["₹8000", "₹5000", "₹3000"],
        maxTeamSize: 2,
        isTeamEvent: true,
        registrationFee: 100,
        imageUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800"
      },
      {
        name: "TECH TALKS",
        description: "Technical Debate competition on trending technology topics",
        category: "Debate",
        rules: [
          "Team of 2-3 members",
          "Topics announced 30 minutes before debate",
          "5 minutes preparation time",
          "3 rounds of debate",
          "Judged on content, delivery, and rebuttals"
        ],
        prizes: ["₹10000", "₹6000", "₹4000"],
        maxTeamSize: 3,
        isTeamEvent: true,
        registrationFee: 150,
        imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800"
      },
      {
        name: "INGENIUM",
        description: "Problem Solving Event with algorithmic and logical challenges",
        category: "Problem Solving",
        rules: [
          "Individual participation",
          "3 rounds of increasing difficulty",
          "Time limit for each round",
          "Programming language of choice",
          "Online judge system"
        ],
        prizes: ["₹12000", "₹8000", "₹5000"],
        maxTeamSize: 1,
        isTeamEvent: false,
        registrationFee: 200,
        imageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800"
      },
      {
        name: "DRAFT TO DRIFT",
        description: "UI/UX Design Competition creating innovative user interfaces",
        category: "Design",
        rules: [
          "Individual or team of 2",
          "Duration: 4 hours",
          "Design tools of choice",
          "Problem statement provided",
          "Presentation required"
        ],
        prizes: ["₹15000", "₹10000", "₹6000"],
        maxTeamSize: 2,
        isTeamEvent: true,
        registrationFee: 250,
        imageUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800"
      },
      {
        name: "STARTUP UTSAV",
        description: "Startup Idea Presentation and Pitch Competition",
        category: "Entrepreneurship",
        rules: [
          "Team of 2-4 members",
          "10 minutes presentation + 5 minutes Q&A",
          "Business plan required",
          "Prototype/MVP preferred",
          "Feasibility and innovation judged"
        ],
        prizes: ["₹20000", "₹12000", "₹8000"],
        maxTeamSize: 4,
        isTeamEvent: true,
        registrationFee: 300,
        imageUrl: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800"
      },
      {
        name: "SYNTAX VS SEMANTICS",
        description: "LLM vs ML On-Spot Coding Event with AI/ML challenges",
        category: "AI/ML Coding",
        rules: [
          "Individual participation",
          "Real-time coding challenges",
          "LLM and ML problem statements",
          "Language: Python preferred",
          "Live evaluation system"
        ],
        prizes: ["₹18000", "₹12000", "₹8000"],
        maxTeamSize: 1,
        isTeamEvent: false,
        registrationFee: 350,
        imageUrl: "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800"
      },
      {
        name: "SUIT PURSUIT",
        description: "A Game of Treasure Hunting with technical clues and challenges",
        category: "Treasure Hunt",
        rules: [
          "Team of 3-4 members",
          "Multi-stage treasure hunt",
          "Technical and logical clues",
          "QR code scanning involved",
          "Time-bound challenges"
        ],
        prizes: ["₹10000", "₹7000", "₹4000"],
        maxTeamSize: 4,
        isTeamEvent: true,
        registrationFee: 200,
        imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800"
      }
    ];

    techfestEventsData.forEach(eventData => {
      const id = randomUUID();
      const event: TechfestEvent = {
        id,
        ...eventData,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.techfestEvents.set(id, event);
    });
  }

  async initializeData(): Promise<void> {
    console.log("In-memory storage initialized with TechFest 2025 events");
  }

  // TechFest Events methods
  async getTechfestEvents(): Promise<TechfestEvent[]> {
    return Array.from(this.techfestEvents.values());
  }

  async getTechfestEvent(id: string): Promise<TechfestEvent | undefined> {
    return this.techfestEvents.get(id);
  }

  async createTechfestEvent(event: InsertTechfestEvent): Promise<TechfestEvent> {
    const id = randomUUID();
    const newEvent: TechfestEvent = {
      ...event,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.techfestEvents.set(id, newEvent);
    return newEvent;
  }

  async updateTechfestEvent(id: string, event: Partial<TechfestEvent>): Promise<TechfestEvent | undefined> {
    const existing = this.techfestEvents.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...event, updatedAt: new Date() };
    this.techfestEvents.set(id, updated);
    return updated;
  }

  async deleteTechfestEvent(id: string): Promise<boolean> {
    return this.techfestEvents.delete(id);
  }

  // TechFest Registrations methods
  async getTechfestRegistrations(): Promise<TechfestRegistration[]> {
    return Array.from(this.techfestRegistrations.values());
  }

  async getTechfestRegistration(id: string): Promise<TechfestRegistration | undefined> {
    return this.techfestRegistrations.get(id);
  }

  async createTechfestRegistration(registration: InsertTechfestRegistration): Promise<TechfestRegistration> {
    const id = randomUUID();
    const totalFee = registration.events.length * 100; // Base calculation
    const newRegistration: TechfestRegistration = {
      ...registration,
      id,
      totalFee,
      paymentStatus: "pending",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.techfestRegistrations.set(id, newRegistration);
    return newRegistration;
  }

  async updateTechfestRegistration(id: string, registration: Partial<TechfestRegistration>): Promise<TechfestRegistration | undefined> {
    const existing = this.techfestRegistrations.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...registration, updatedAt: new Date() };
    this.techfestRegistrations.set(id, updated);
    return updated;
  }

  async deleteTechfestRegistration(id: string): Promise<boolean> {
    return this.techfestRegistrations.delete(id);
  }

  async getTechfestRegistrationsByEmail(email: string): Promise<TechfestRegistration[]> {
    return Array.from(this.techfestRegistrations.values()).filter(reg => reg.email === email);
  }

  // Events
  async getEvents(): Promise<Event[]> {
    return Array.from(this.events.values());
  }

  async getEvent(id: string): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const id = randomUUID();
    const newEvent: Event = { 
      ...event, 
      id, 
      createdAt: new Date(),
      tags: event.tags || null,
      imageUrl: event.imageUrl || null,
      featured: event.featured || null
    };
    this.events.set(id, newEvent);
    return newEvent;
  }

  async updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined> {
    const existing = this.events.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...event };
    this.events.set(id, updated);
    return updated;
  }

  async deleteEvent(id: string): Promise<boolean> {
    return this.events.delete(id);
  }

  // Team Members
  async getTeamMembers(): Promise<TeamMember[]> {
    return Array.from(this.teamMembers.values());
  }

  async getTeamMember(id: string): Promise<TeamMember | undefined> {
    return this.teamMembers.get(id);
  }

  async createTeamMember(member: InsertTeamMember): Promise<TeamMember> {
    const id = randomUUID();
    const newMember: TeamMember = { 
      ...member, 
      id, 
      createdAt: new Date(),
      imageUrl: member.imageUrl || null
    };
    this.teamMembers.set(id, newMember);
    return newMember;
  }

  async updateTeamMember(id: string, member: Partial<InsertTeamMember>): Promise<TeamMember | undefined> {
    const existing = this.teamMembers.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...member };
    this.teamMembers.set(id, updated);
    return updated;
  }

  async deleteTeamMember(id: string): Promise<boolean> {
    return this.teamMembers.delete(id);
  }

  // Gallery
  async getGalleryImages(): Promise<GalleryImage[]> {
    return Array.from(this.galleryImages.values());
  }

  async getGalleryImage(id: string): Promise<GalleryImage | undefined> {
    return this.galleryImages.get(id);
  }

  async createGalleryImage(image: InsertGalleryImage): Promise<GalleryImage> {
    const id = randomUUID();
    const newImage: GalleryImage = { 
      ...image, 
      id, 
      createdAt: new Date(),
      description: image.description || null
    };
    this.galleryImages.set(id, newImage);
    return newImage;
  }

  async updateGalleryImage(id: string, image: Partial<InsertGalleryImage>): Promise<GalleryImage | undefined> {
    const existing = this.galleryImages.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...image };
    this.galleryImages.set(id, updated);
    return updated;
  }

  async deleteGalleryImage(id: string): Promise<boolean> {
    return this.galleryImages.delete(id);
  }

  // Admin Authentication
  async getAdmin(id: string): Promise<Admin | undefined> {
    return this.admins.get(id);
  }

  async getAdminByUsername(username: string): Promise<Admin | undefined> {
    return Array.from(this.admins.values()).find(admin => admin.username === username);
  }

  async createAdmin(admin: InsertAdmin): Promise<Admin> {
    const id = randomUUID();
    const newAdmin: Admin = { ...admin, id, createdAt: new Date() };
    this.admins.set(id, newAdmin);
    return newAdmin;
  }

  // Registrations
  async getRegistrations(): Promise<Registration[]> {
    return Array.from(this.registrations.values());
  }

  async getRegistrationsByEvent(eventId: string): Promise<Registration[]> {
    return Array.from(this.registrations.values()).filter(reg => reg.eventId === eventId);
  }

  async createRegistration(registration: InsertRegistration): Promise<Registration> {
    const id = randomUUID();
    const newRegistration: Registration = { 
      ...registration, 
      id, 
      createdAt: new Date(),
      status: registration.status || "pending",
      phone: registration.phone || null
    };
    this.registrations.set(id, newRegistration);
    return newRegistration;
  }

  async updateRegistrationStatus(id: string, status: string): Promise<Registration | undefined> {
    const existing = this.registrations.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, status };
    this.registrations.set(id, updated);
    return updated;
  }

  // About Content
  async getAboutContent(): Promise<AboutContent[]> {
    return Array.from(this.aboutContent.values());
  }

  async getAboutContentBySection(section: string): Promise<AboutContent | undefined> {
    return this.aboutContent.get(section);
  }

  async updateAboutContent(section: string, content: InsertAboutContent): Promise<AboutContent> {
    const id = randomUUID();
    const updated: AboutContent = { 
      ...content, 
      id, 
      section, 
      updatedAt: new Date(),
      imageUrl: content.imageUrl || null
    };
    this.aboutContent.set(section, updated);
    return updated;
  }

  // Users
  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  // Removed getUserByClerkId since we're not using Clerk

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async authenticateUser(username: string, password: string): Promise<User | undefined> {
    console.log(`Attempting to authenticate user: ${username}`);
    const user = Array.from(this.users.values()).find(user => user.username === username);
    console.log(`User found:`, user ? { username: user.username, isApproved: user.isApproved } : 'Not found');
    if (user && user.password === password && user.isApproved) {
      console.log(`Authentication successful for user: ${username}`);
      return user;
    }
    console.log(`Authentication failed for user: ${username}`);
    return undefined;
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = randomUUID();
    const newUser: User = { 
      ...user, 
      id, 
      role: user.role || "user", 
      password: user.password || null,
      createdAt: new Date(), 
      updatedAt: new Date() 
    };
    this.users.set(id, newUser);
    return newUser;
  }

  async updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined> {
    const existing = this.users.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...user };
    this.users.set(id, updated);
    return updated;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async approveUser(id: string): Promise<User | undefined> {
    const existing = this.users.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, isApproved: true };
    this.users.set(id, updated);
    return updated;
  }

  async bulkCreateUsers(usersToCreate: Array<{ username: string; email: string; password: string }>): Promise<User[]> {
    const createdUsers: User[] = [];
    for (const user of usersToCreate) {
      const id = randomUUID();
      const newUser: User = {
        id,
        username: user.username,
        email: user.email,
        password: user.password,
        role: "user",
        isApproved: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.users.set(id, newUser);
      createdUsers.push(newUser);
    }
    return createdUsers;
  }

  // Polls
  async getPolls(): Promise<Poll[]> {
    return Array.from(this.polls.values());
  }

  async getPoll(id: string): Promise<Poll | undefined> {
    return this.polls.get(id);
  }

  async createPoll(poll: InsertPoll): Promise<Poll> {
    const id = randomUUID();
    const newPoll: Poll = { 
      ...poll, 
      id, 
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.polls.set(id, newPoll);
    return newPoll;
  }

  async updatePoll(id: string, poll: Partial<InsertPoll>): Promise<Poll | undefined> {
    const existing = this.polls.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...poll };
    this.polls.set(id, updated);
    return updated;
  }

  async deletePoll(id: string): Promise<boolean> {
    return this.polls.delete(id);
  }

  async getPollWithResponses(id: string): Promise<{ poll: Poll; responses: PollResponse[]; totalVotes: number } | undefined> {
    const poll = this.polls.get(id);
    if (!poll) return undefined;

    const responses = Array.from(this.pollResponses.values()).filter(
      (response) => response.pollId === id
    );
    const totalVotes = responses.length;

    return { poll, responses, totalVotes };
  }

  // Poll Responses
  async createPollResponse(response: InsertPollResponse): Promise<PollResponse> {
    const id = randomUUID();
    const newResponse: PollResponse = {
      ...response,
      id,
      createdAt: new Date(),
      selectedOption: response.selectedOption,
    };
    this.pollResponses.set(id, newResponse);
    return newResponse;
  }

  async getUserPollResponse(pollId: string, userId: string): Promise<PollResponse | undefined> {
    return Array.from(this.pollResponses.values()).find(
      (response) => response.pollId === pollId && response.userId === userId
    );
  }

  async getPollResponses(pollId: string): Promise<PollResponse[]> {
    return Array.from(this.pollResponses.values()).filter(
      (response) => response.pollId === pollId
    );
  }

  // Announcements
  async getAnnouncements(): Promise<Announcement[]> {
    return Array.from(this.announcements.values());
  }

  async getAnnouncement(id: string): Promise<Announcement | undefined> {
    return this.announcements.get(id);
  }

  async createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement> {
    const id = randomUUID();
    const newAnnouncement: Announcement = {
      ...announcement,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.announcements.set(id, newAnnouncement);
    return newAnnouncement;
  }

  async updateAnnouncement(id: string, announcement: Partial<InsertAnnouncement>): Promise<Announcement | undefined> {
    const existing = this.announcements.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...announcement };
    this.announcements.set(id, updated);
    return updated;
  }

  async deleteAnnouncement(id: string): Promise<boolean> {
    return this.announcements.delete(id);
  }

  // Announcement Replies
  async createAnnouncementReply(reply: InsertAnnouncementReply): Promise<AnnouncementReply> {
    const id = randomUUID();
    const newReply: AnnouncementReply = {
      ...reply,
      id,
      createdAt: new Date(),
    };
    this.announcementReplies.set(id, newReply);
    return newReply;
  }

  async getAnnouncementReplies(announcementId: string): Promise<AnnouncementReply[]> {
    return Array.from(this.announcementReplies.values()).filter(
      (reply) => reply.announcementId === announcementId
    );
  }

  async getPollResponses(pollId: string): Promise<PollResponse[]> {
    return Array.from(this.pollResponses.values()).filter(
      (response) => response.pollId === pollId
    );
  }

  // Course Library
  async getCourseLibrary(): Promise<CourseLibrary[]> {
    return Array.from(this.courseLibrary.values());
  }

  async getCourse(id: string): Promise<CourseLibrary | undefined> {
    return this.courseLibrary.get(id);
  }

  async createCourse(course: InsertCourseLibrary): Promise<CourseLibrary> {
    const id = randomUUID();
    const newCourse: CourseLibrary = {
      ...course,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.courseLibrary.set(id, newCourse);
    return newCourse;
  }

  async updateCourse(id: string, course: Partial<InsertCourseLibrary>): Promise<CourseLibrary | undefined> {
    const existing = this.courseLibrary.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...course };
    this.courseLibrary.set(id, updated);
    return updated;
  }

  async deleteCourse(id: string): Promise<boolean> {
    return this.courseLibrary.delete(id);
  }
}

export class DatabaseStorage implements IStorage {
  private static async initializeDatabase() {
    try {
      const dbModule = await import("./db");
      db = dbModule.db;
      pool = dbModule.pool;
    } catch (error) {
      throw new Error(`Failed to initialize database: ${error}`);
    }
  }

  async initializeData() {
    // Initialize database connection first
    await DatabaseStorage.initializeDatabase();
    
    // Check if admin exists, if not create default admin
    const existingAdmin = await db.select().from(admins).limit(1);
    if (existingAdmin.length === 0) {
      await db.insert(admins).values({
        id: randomUUID(),
        username: "admin",
        password: "admin123", // In real app, this should be hashed
        email: "admin@innovare.club",
      });
    }

    // Check if about content exists, if not create default
    const existingAbout = await db.select().from(aboutContent).limit(1);
    if (existingAbout.length === 0) {
      await db.insert(aboutContent).values({
        id: randomUUID(),
        section: "hero",
        title: "Welcome to Innovare Technical Club",
        content: "Fostering innovation and technical excellence through collaborative learning and cutting-edge projects.",
        imageUrl: null,
      });
    }

    // Check if users exist, if not create default users
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length === 0) {
      await db.insert(users).values([
        {
          id: randomUUID(),
          username: "demo_user",
          email: "demo@innovare.club",
          password: "password123",
          role: "user",
          isApproved: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: randomUUID(),
          username: "coordinator",
          email: "coordinator@innovare.club",
          password: "password123",
          role: "coordinator",
          isApproved: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: randomUUID(),
          username: "deepanshu",
          email: "balharadeepanshu-013@gmail.com",
          password: "admin123",
          role: "super_admin",
          isApproved: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ]);
    }

    // Add sample events if none exist
    const existingEvents = await db.select().from(events).limit(1);
    if (existingEvents.length === 0) {
      await db.insert(events).values([
        {
          id: randomUUID(),
          title: "Tech Workshop 2024",
          description: "Join us for an intensive workshop on modern web development technologies.",
          date: new Date("2024-09-15"),
          location: "Main Auditorium",
          tags: ["workshop", "web-dev"],
          imageUrl: "https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?w=800",
          featured: 1,
        },
        {
          id: randomUUID(),
          title: "AI/ML Bootcamp",
          description: "Explore the fundamentals of Artificial Intelligence and Machine Learning.",
          date: new Date("2024-10-20"),
          location: "Computer Lab",
          tags: ["ai", "ml", "bootcamp"],
          imageUrl: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800",
          featured: 0,
        }
      ]);
    }
    
    // Add sample gallery images if none exist
    const existingGallery = await db.select().from(galleryImages).limit(1);
    if (existingGallery.length === 0) {
      await db.insert(galleryImages).values([
        {
          id: randomUUID(),
          title: "Tech Workshop 2023",
          imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
          description: "Students collaborating on innovative projects",
        },
        {
          id: randomUUID(),
          title: "AI Hackathon",
          imageUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800",
          description: "24-hour hackathon focused on AI solutions",
        }
      ]);
    }
  }

  // Events
  async getEvents(): Promise<Event[]> {
    return await db.select().from(events);
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event || undefined;
  }

  async createEvent(event: InsertEvent): Promise<Event> {
    const id = randomUUID();
    const [newEvent] = await db
      .insert(events)
      .values({ 
        ...event, 
        id,
        tags: event.tags || null,
        imageUrl: event.imageUrl || null,
        featured: event.featured || null
      })
      .returning();
    return newEvent;
  }

  async updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined> {
    const [updated] = await db
      .update(events)
      .set(event)
      .where(eq(events.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteEvent(id: string): Promise<boolean> {
    const result = await db.delete(events).where(eq(events.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Team Members
  async getTeamMembers(): Promise<TeamMember[]> {
    return await db.select().from(teamMembers);
  }

  async getTeamMember(id: string): Promise<TeamMember | undefined> {
    const [member] = await db.select().from(teamMembers).where(eq(teamMembers.id, id));
    return member || undefined;
  }

  async createTeamMember(member: InsertTeamMember): Promise<TeamMember> {
    const id = randomUUID();
    const [newMember] = await db
      .insert(teamMembers)
      .values({ 
        ...member, 
        id,
        imageUrl: member.imageUrl || null
      })
      .returning();
    return newMember;
  }

  async updateTeamMember(id: string, member: Partial<InsertTeamMember>): Promise<TeamMember | undefined> {
    const [updated] = await db
      .update(teamMembers)
      .set(member)
      .where(eq(teamMembers.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteTeamMember(id: string): Promise<boolean> {
    const result = await db.delete(teamMembers).where(eq(teamMembers.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Gallery
  async getGalleryImages(): Promise<GalleryImage[]> {
    return await db.select().from(galleryImages);
  }

  async getGalleryImage(id: string): Promise<GalleryImage | undefined> {
    const [image] = await db.select().from(galleryImages).where(eq(galleryImages.id, id));
    return image || undefined;
  }

  async createGalleryImage(image: InsertGalleryImage): Promise<GalleryImage> {
    const id = randomUUID();
    const [newImage] = await db
      .insert(galleryImages)
      .values({ 
        ...image, 
        id,
        description: image.description || null
      })
      .returning();
    return newImage;
  }

  async updateGalleryImage(id: string, image: Partial<InsertGalleryImage>): Promise<GalleryImage | undefined> {
    const [updated] = await db
      .update(galleryImages)
      .set(image)
      .where(eq(galleryImages.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteGalleryImage(id: string): Promise<boolean> {
    const result = await db.delete(galleryImages).where(eq(galleryImages.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Admin Authentication
  async getAdmin(id: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.id, id));
    return admin || undefined;
  }

  async getAdminByUsername(username: string): Promise<Admin | undefined> {
    const [admin] = await db.select().from(admins).where(eq(admins.username, username));
    return admin || undefined;
  }

  async createAdmin(admin: InsertAdmin): Promise<Admin> {
    const id = randomUUID();
    const [newAdmin] = await db
      .insert(admins)
      .values({ ...admin, id })
      .returning();
    return newAdmin;
  }

  // Registrations
  async getRegistrations(): Promise<Registration[]> {
    return await db.select().from(registrations);
  }

  async getRegistrationsByEvent(eventId: string): Promise<Registration[]> {
    return await db.select().from(registrations).where(eq(registrations.eventId, eventId));
  }

  async createRegistration(registration: InsertRegistration): Promise<Registration> {
    const id = randomUUID();
    const [newRegistration] = await db
      .insert(registrations)
      .values({ 
        ...registration, 
        id,
        status: registration.status || "pending",
        phone: registration.phone || null
      })
      .returning();
    return newRegistration;
  }

  async updateRegistrationStatus(id: string, status: string): Promise<Registration | undefined> {
    const [updated] = await db
      .update(registrations)
      .set({ status })
      .where(eq(registrations.id, id))
      .returning();
    return updated || undefined;
  }

  // About Content
  async getAboutContent(): Promise<AboutContent[]> {
    return await db.select().from(aboutContent);
  }

  async getAboutContentBySection(section: string): Promise<AboutContent | undefined> {
    const [content] = await db.select().from(aboutContent).where(eq(aboutContent.section, section));
    return content || undefined;
  }

  async updateAboutContent(section: string, content: InsertAboutContent): Promise<AboutContent> {
    const existing = await this.getAboutContentBySection(section);
    if (existing) {
      const [updated] = await db
        .update(aboutContent)
        .set({ ...content, updatedAt: new Date() })
        .where(eq(aboutContent.section, section))
        .returning();
      return updated;
    } else {
      const id = randomUUID();
      const [newContent] = await db
        .insert(aboutContent)
        .values({ 
          ...content, 
          id, 
          section,
          imageUrl: content.imageUrl || null
        })
        .returning();
      return newContent;
    }
  }

  // Users
  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  // Removed getUserByClerkId since we're not using Clerk

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async authenticateUser(username: string, password: string): Promise<User | undefined> {
    console.log(`Attempting to authenticate user: ${username}`);
    const [user] = await db.select().from(users).where(eq(users.username, username));
    console.log(`User found:`, user ? { username: user.username, isApproved: user.isApproved } : 'Not found');
    if (user && user.password === password && user.isApproved) {
      console.log(`Authentication successful for user: ${username}`);
      return user;
    }
    console.log(`Authentication failed for user: ${username}`);
    return undefined;
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = randomUUID();
    const [newUser] = await db
      .insert(users)
      .values({ 
        ...user, 
        id, 
        role: user.role || "user", 
        password: user.password || null,
        updatedAt: new Date() 
      })
      .returning();
    return newUser;
  }

  async updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined> {
    const [updated] = await db
      .update(users)
      .set(user)
      .where(eq(users.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return (result.rowCount || 0) > 0;
  }

  async approveUser(id: string): Promise<User | undefined> {
    const [updated] = await db
      .update(users)
      .set({ isApproved: true })
      .where(eq(users.id, id))
      .returning();
    return updated || undefined;
  }

  async bulkCreateUsers(usersToCreate: Array<{ username: string; email: string; password: string }>): Promise<User[]> {
    const createdUsers: User[] = [];
    for (const user of usersToCreate) {
      const id = randomUUID();
      const [newUser] = await db
        .insert(users)
        .values({
          id,
          username: user.username,
          email: user.email,
          password: user.password,
          role: "user",
          isApproved: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();
      createdUsers.push(newUser);
    }
    return createdUsers;
  }

  // Polls
  async getPolls(): Promise<Poll[]> {
    return await db.select().from(polls);
  }

  async getPoll(id: string): Promise<Poll | undefined> {
    const [poll] = await db.select().from(polls).where(eq(polls.id, id));
    return poll || undefined;
  }

  async createPoll(poll: InsertPoll): Promise<Poll> {
    const id = randomUUID();
    const [newPoll] = await db
      .insert(polls)
      .values({ 
        ...poll, 
        id,
        createdAt: new Date(),
        updatedAt: new Date()
      })
      .returning();
    return newPoll;
  }

  async updatePoll(id: string, poll: Partial<InsertPoll>): Promise<Poll | undefined> {
    const [updated] = await db
      .update(polls)
      .set(poll)
      .where(eq(polls.id, id))
      .returning();
    return updated || undefined;
  }

  async deletePoll(id: string): Promise<boolean> {
    const result = await db.delete(polls).where(eq(polls.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getPollWithResponses(id: string): Promise<{ poll: Poll; responses: PollResponse[]; totalVotes: number } | undefined> {
    const poll = await this.getPoll(id);
    if (!poll) return undefined;

    const responses = await db.select().from(pollResponses).where(eq(pollResponses.pollId, id));
    const totalVotes = responses.length;

    return { poll, responses, totalVotes };
  }

  // Poll Responses
  async createPollResponse(response: InsertPollResponse): Promise<PollResponse> {
    const id = randomUUID();
    const [newResponse] = await db
      .insert(pollResponses)
      .values({ 
        ...response, 
        id,
        createdAt: new Date(),
        selectedOption: response.selectedOption,
      })
      .returning();
    return newResponse;
  }

  async getUserPollResponse(pollId: string, userId: string): Promise<PollResponse | undefined> {
    const [response] = await db.select().from(pollResponses).where(and(eq(pollResponses.pollId, pollId), eq(pollResponses.userId, userId)));
    return response || undefined;
  }

  async getPollResponses(pollId: string): Promise<PollResponse[]> {
    return await db.select().from(pollResponses).where(eq(pollResponses.pollId, pollId));
  }

  // Announcements
  async getAnnouncements(): Promise<Announcement[]> {
    return await db.select().from(announcements);
  }

  async getAnnouncement(id: string): Promise<Announcement | undefined> {
    const [announcement] = await db.select().from(announcements).where(eq(announcements.id, id));
    return announcement || undefined;
  }

  async createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement> {
    const id = randomUUID();
    const [newAnnouncement] = await db
      .insert(announcements)
      .values({ 
        ...announcement, 
        id,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    return newAnnouncement;
  }

  async updateAnnouncement(id: string, announcement: Partial<InsertAnnouncement>): Promise<Announcement | undefined> {
    const [updated] = await db
      .update(announcements)
      .set(announcement)
      .where(eq(announcements.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteAnnouncement(id: string): Promise<boolean> {
    const result = await db.delete(announcements).where(eq(announcements.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Announcement Replies
  async createAnnouncementReply(reply: InsertAnnouncementReply): Promise<AnnouncementReply> {
    const id = randomUUID();
    console.log("Creating announcement reply:", { ...reply, id });
    try {
      const [newReply] = await db
        .insert(announcementReplies)
        .values({ 
          ...reply, 
          id,
          createdAt: new Date(),
        })
        .returning();
      console.log("Announcement reply created successfully:", newReply);
      return newReply;
    } catch (error) {
      console.error("Error creating announcement reply:", error);
      throw error;
    }
  }

  async getAnnouncementReplies(announcementId: string): Promise<AnnouncementReply[]> {
    try {
      console.log("Fetching replies for announcement:", announcementId);
      const replies = await db.select().from(announcementReplies).where(eq(announcementReplies.announcementId, announcementId));
      console.log("Found replies:", replies);
      
      // If username column doesn't exist, we need to fetch usernames separately
      const repliesWithUsernames = await Promise.all(
        replies.map(async (reply) => {
          try {
            const user = await this.getUser(reply.userId);
            return {
              ...reply,
              username: user?.username || 'Unknown User'
            };
          } catch (error) {
            console.error("Error fetching user for reply:", error);
            return {
              ...reply,
              username: 'Unknown User'
            };
          }
        })
      );
      
      return repliesWithUsernames;
    } catch (error) {
      console.error("Error fetching announcement replies:", error);
      throw error;
    }
  }

  async getPollResponses(pollId: string): Promise<PollResponse[]> {
    try {
      const responses = await db.select().from(pollResponses).where(eq(pollResponses.pollId, pollId));
      
      // If username column doesn't exist, we need to fetch usernames separately
      const responsesWithUsernames = await Promise.all(
        responses.map(async (response) => {
          try {
            const user = await this.getUser(response.userId);
            return {
              ...response,
              username: user?.username || 'Unknown User'
            };
          } catch (error) {
            console.error("Error fetching user for response:", error);
            return {
              ...response,
              username: 'Unknown User'
            };
          }
        })
      );
      
      return responsesWithUsernames;
    } catch (error) {
      console.error("Error fetching poll responses:", error);
      throw error;
    }
  }

  // Course Library
  async getCourseLibrary(): Promise<CourseLibrary[]> {
    return await db.select().from(courseLibrary);
  }

  async getCourse(id: string): Promise<CourseLibrary | undefined> {
    const [course] = await db.select().from(courseLibrary).where(eq(courseLibrary.id, id));
    return course || undefined;
  }

  async createCourse(course: InsertCourseLibrary): Promise<CourseLibrary> {
    const id = randomUUID();
    const [newCourse] = await db
      .insert(courseLibrary)
      .values({ 
        ...course, 
        id,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    return newCourse;
  }

  async updateCourse(id: string, course: Partial<InsertCourseLibrary>): Promise<CourseLibrary | undefined> {
    const [updated] = await db
      .update(courseLibrary)
      .set(course)
      .where(eq(courseLibrary.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteCourse(id: string): Promise<boolean> {
    const result = await db.delete(courseLibrary).where(eq(courseLibrary.id, id));
    return (result.rowCount || 0) > 0;
  }
}

// Use in-memory storage for development when database is not available
let storage: IStorage;
try {
  // Try to use database storage if DATABASE_URL is available
  if (process.env.DATABASE_URL) {
    storage = new DatabaseStorage();
    // Initialize data on startup
    storage.initializeData().catch(console.error);
  } else {
    // Fallback to in-memory storage
    console.log("No DATABASE_URL found, using in-memory storage");
    storage = new MemStorage();
    // Initialize data on startup
    storage.initializeData().catch(console.error);
  }
} catch (error) {
  console.log("Database connection failed, using in-memory storage:", error);
  storage = new MemStorage();
  // Initialize data on startup
  storage.initializeData().catch(console.error);
}

export { storage };
