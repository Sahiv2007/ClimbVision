import { users, type User, type InsertUser, ClimbingRoute, InsertRoute } from "@shared/schema";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Route-related methods
  createRoute(route: InsertRoute): Promise<ClimbingRoute>;
  getRouteById(id: number): Promise<ClimbingRoute | undefined>;
  getAllRoutes(): Promise<ClimbingRoute[]>;
  getPopularRoutes(): Promise<ClimbingRoute[]>;
  deleteRoute(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private routes: Map<number, ClimbingRoute>;
  private currentUserId: number;
  private currentRouteId: number;

  constructor() {
    this.users = new Map();
    this.routes = new Map();
    this.currentUserId = 1;
    this.currentRouteId = 1;
    
    // Add some initial sample data for the routes
    this.initSampleRoutes();
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  
  async createRoute(insertRoute: InsertRoute): Promise<ClimbingRoute> {
    const id = this.currentRouteId++;
    const route: ClimbingRoute = { ...insertRoute, id };
    this.routes.set(id, route);
    return route;
  }
  
  async getRouteById(id: number): Promise<ClimbingRoute | undefined> {
    return this.routes.get(id);
  }
  
  async getAllRoutes(): Promise<ClimbingRoute[]> {
    return Array.from(this.routes.values());
  }
  
  async getPopularRoutes(): Promise<ClimbingRoute[]> {
    // Return sample routes with distance information
    return Array.from(this.routes.values())
      .map(route => ({
        ...route,
        distance: Math.round(Math.random() * 10 * 10) / 10 // Random distance between 0-10 miles with 1 decimal place
      }))
      .sort((a, b) => (a.distance || 0) - (b.distance || 0))
      .slice(0, 5); // Return closest 5 routes
  }
  
  async deleteRoute(id: number): Promise<boolean> {
    return this.routes.delete(id);
  }
  
  // Initialize with some sample routes
  private initSampleRoutes(): void {
    const sampleRoutes: Omit<ClimbingRoute, 'id'>[] = [
      {
        userId: 1,
        name: "Red Route",
        image: "https://pixabay.com/get/g9de3f1a55a8b5af402d51d094a12996b46349e954ccf93f739705af7ab6fd7eabbceb07f4fc7f0ddeb7dbdc1c606250bab81cc0a1e543c3b0736f63435a34719_1280.jpg",
        difficulty: "V4",
        gradeType: "V",
        routeType: "Boulder",
        cruxDescription: "The most challenging part requires balancing on small crimps while moving dynamically.",
        techniques: ["Use heel hook", "Flag opposite leg", "Keep core tension"],
        holds: [
          { id: 1, type: "start", x: 50, y: 85 },
          { id: 2, type: "regular", x: 45, y: 75 },
          { id: 3, type: "regular", x: 55, y: 65 },
          { id: 4, type: "crux", x: 45, y: 55 },
          { id: 5, type: "regular", x: 50, y: 45 },
          { id: 6, type: "regular", x: 45, y: 35 },
          { id: 7, type: "finish", x: 50, y: 25 }
        ],
        createdAt: new Date().toISOString()
      },
      {
        userId: 1,
        name: "Granite Face",
        image: "https://pixabay.com/get/gd4ecd173978b66d29092ff3f2cc1a5f8a24d5c079f4db6cb1f236bf1439d48a69de83aaf21649d41c71fa46adbb989b5615bef8bc669b670cc97aa5a2979415e_1280.jpg",
        difficulty: "5.10c",
        gradeType: "YDS",
        routeType: "Sport",
        cruxDescription: "Technical face climbing on small holds with limited footholds.",
        techniques: ["Maintain three points of contact", "Use small footholds effectively", "Rest at good stances"],
        holds: [
          { id: 1, type: "start", x: 48, y: 90 },
          { id: 2, type: "regular", x: 52, y: 80 },
          { id: 3, type: "regular", x: 45, y: 70 },
          { id: 4, type: "crux", x: 55, y: 60 },
          { id: 5, type: "crux", x: 50, y: 50 },
          { id: 6, type: "regular", x: 45, y: 40 },
          { id: 7, type: "regular", x: 55, y: 30 },
          { id: 8, type: "finish", x: 50, y: 20 }
        ],
        createdAt: new Date().toISOString()
      },
      {
        userId: 1,
        name: "Blue Overhang",
        image: "https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        difficulty: "V6",
        gradeType: "V",
        routeType: "Boulder",
        cruxDescription: "Powerful moves on steep terrain requiring good body tension.",
        techniques: ["Heel hooks for stability", "Engage core for overhang", "Dynamic movement to good holds"],
        holds: [
          { id: 1, type: "start", x: 45, y: 85 },
          { id: 2, type: "regular", x: 55, y: 75 },
          { id: 3, type: "regular", x: 50, y: 65 },
          { id: 4, type: "crux", x: 45, y: 55 },
          { id: 5, type: "crux", x: 55, y: 45 },
          { id: 6, type: "regular", x: 50, y: 35 },
          { id: 7, type: "finish", x: 45, y: 20 }
        ],
        createdAt: new Date().toISOString()
      },
      {
        userId: 1,
        name: "Sunset Crack",
        image: "https://images.unsplash.com/photo-1596495577886-d920f1fb7238?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=800",
        difficulty: "5.11a",
        gradeType: "YDS",
        routeType: "Trad",
        cruxDescription: "Sustained crack climbing requiring various jamming techniques.",
        techniques: ["Hand jamming technique", "Rest when possible", "Use efficient foot jams"],
        holds: [
          { id: 1, type: "start", x: 48, y: 90 },
          { id: 2, type: "regular", x: 52, y: 80 },
          { id: 3, type: "regular", x: 48, y: 70 },
          { id: 4, type: "regular", x: 52, y: 60 },
          { id: 5, type: "crux", x: 48, y: 50 },
          { id: 6, type: "crux", x: 52, y: 40 },
          { id: 7, type: "regular", x: 48, y: 30 },
          { id: 8, type: "finish", x: 52, y: 20 }
        ],
        createdAt: new Date().toISOString()
      }
    ];
    
    sampleRoutes.forEach(route => {
      const id = this.currentRouteId++;
      this.routes.set(id, { ...route, id });
    });
  }
}

export const storage = new MemStorage();
