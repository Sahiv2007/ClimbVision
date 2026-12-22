import type { ClimbingRoute } from "@shared/schema";

// Starter routes shown in a fresh install (owned by no user).
export const SAMPLE_ROUTES: Omit<ClimbingRoute, 'id'>[] = [
  {
    userId: null, // seed data: owned by no one
    name: "Devil's Lake - Balanced Rock",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    difficulty: "5.7",
    gradeType: "YDS",
    routeType: "Trad",
    cruxDescription: "Classic Wisconsin quartzite climbing with excellent friction and solid protection opportunities.",
    techniques: ["Quartzite face climbing", "Crack protection", "Friction footwork"],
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
    userId: null, // seed data: owned by no one
    name: "Holy Hill Boulders",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    difficulty: "V3",
    gradeType: "V",
    routeType: "Boulder",
    cruxDescription: "Local granite bouldering with technical moves and good holds. Perfect for training sessions.",
    techniques: ["Heel hooks on granite", "Mantling technique", "Dynamic movement to holds"],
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
    userId: null, // seed data: owned by no one
    name: "Blue Mounds - East Face",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    difficulty: "V4",
    gradeType: "V",
    routeType: "Boulder",
    cruxDescription: "Challenging quartzite bouldering with technical sequences and varied holds.",
    techniques: ["Quartzite friction", "Small hold crimping", "Precise footwork"],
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
    userId: null, // seed data: owned by no one
    name: "Sunset Crack",
    image: "https://images.unsplash.com/photo-1522163182402-834f871fd851?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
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
