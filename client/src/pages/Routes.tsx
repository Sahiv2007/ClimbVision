import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SavedRoute } from "@/types/types";
import { Search, Filter, MapPin, LocateFixed } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import RouteAnalysisSheet from "@/components/RouteAnalysisSheet";
import MapView from "@/components/MapView";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface UserProfileData {
  name: string;
  location: string;
  city: string;
  address: string;
  latitude: string;
  longitude: string;
  preferredGym: string;
  experience: string;
  favoriteClimbingType: string;
}

const DEFAULT_PROFILE: UserProfileData = {
  name: "",
  location: "",
  city: "",
  address: "",
  latitude: "",
  longitude: "",
  preferredGym: "",
  experience: "Beginner",
  favoriteClimbingType: "Bouldering"
};

const Routes = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoute, setSelectedRoute] = useState<SavedRoute | null>(null);
  const [analysisVisible, setAnalysisVisible] = useState(false);
  const [userLocation, setUserLocation] = useState<string | null>(null);
  const [userCity, setUserCity] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState<string | null>(null);
  const [routeTypeFilter, setRouteTypeFilter] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"nearby" | "dream">("nearby");
  const [dreamRoutes, setDreamRoutes] = useState<any[]>([]);
  const [userCoordinates, setUserCoordinates] = useState<[number, number] | null>(null);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [searchSuggestions, setSearchSuggestions] = useState<string[]>([]);
  const { toast } = useToast();
  
  // Load user profile and dream routes
  useEffect(() => {
    try {
      const profileDataStr = localStorage.getItem("userProfile");
      if (profileDataStr) {
        const profileData = JSON.parse(profileDataStr) as UserProfileData;
        setUserLocation(profileData.location || null);
        setUserCity(profileData.city || null);
        
        // Set coordinates if available
        if (profileData.latitude && profileData.longitude) {
          const lat = parseFloat(profileData.latitude);
          const lng = parseFloat(profileData.longitude);
          if (!isNaN(lat) && !isNaN(lng)) {
            console.log("Setting user coordinates:", [lat, lng]);
            setUserCoordinates([lat, lng]);
          }
        } else {
          console.log("No coordinates found in profile data");
          // Default coordinates based on city
          if (profileData.city) {
            const cityCoords = {
              "Los Angeles": [34.0522, -118.2437],
              "New York": [40.7128, -74.0060],
              "Boulder": [40.0150, -105.2705],
              "Yosemite": [37.8651, -119.5383],
            };
            
            const coords = cityCoords[profileData.city as keyof typeof cityCoords];
            if (coords) {
              console.log("Using default city coordinates:", coords);
              setUserCoordinates([coords[0], coords[1]]);
            }
          }
        }
      }
      
      // Load dream routes
      const dreamRoutesStr = localStorage.getItem("dreamRoutes");
      if (dreamRoutesStr) {
        setDreamRoutes(JSON.parse(dreamRoutesStr));
      }
    } catch (error) {
      console.error("Error loading profile data:", error);
    }
  }, []);
  
  // Wisconsin climbing locations for search - complete database with 50 routes
  const wisconsinClimbingAreas = [
    // Menomonee Falls Area
    { name: "Lime Kiln Park Boulder A", lat: 43.1429, lng: -88.0408, id: 1, type: "Bouldering", difficulty: "V0", description: "A 3m high clean slab perfect for friction practice" },
    { name: "Menomonee Park Quarry Face", lat: 43.1420, lng: -88.0420, id: 2, type: "Trad/Top-rope", difficulty: "5.8", description: "An 8m granite wall with two bolted anchors" },
    
    // Devil's Lake State Park - East Bluff
    { name: "Boxwood Chimney", lat: 43.4345, lng: -89.7395, id: 3, type: "Trad/TR", difficulty: "5.2", description: "A 30m feature chimney with hands jams to fists" },
    { name: "Balanced Rock Wall", lat: 43.4142, lng: -89.7247, id: 4, type: "Trad/TR", difficulty: "5.2", description: "A 25m slab with runout sections" },
    { name: "Peter's Project", lat: 43.4140, lng: -89.7250, id: 5, type: "Trad", difficulty: "5.7", description: "20m of featured face climbing" },
    { name: "Thoroughfare", lat: 43.4141, lng: -89.7248, id: 6, type: "Trad", difficulty: "5.11a", description: "Short 15m fin climb with powerful moves" },
    { name: "Upper Diagonal", lat: 43.4347, lng: -89.7388, id: 7, type: "Trad/TR", difficulty: "5.8", description: "Long 35m splitter diagonal crack" },
    { name: "Devil's Doorway", lat: 43.4346, lng: -89.7389, id: 8, type: "Trad", difficulty: "5.9", description: "An 18m roof exit requiring heel-hooks" },
    { name: "Old Route (The Diagonal)", lat: 43.4348, lng: -89.7390, id: 9, type: "Trad", difficulty: "5.7", description: "Classic 30m face with sparse features" },
    { name: "Surprise Route", lat: 43.4345, lng: -89.7387, id: 10, type: "Trad", difficulty: "5.10a", description: "22m of sustained face climbing" },
    
    // Devil's Lake State Park - West Bluff Bouldering
    { name: "Trust Fund Slab", lat: 43.4220, lng: -89.7140, id: 11, type: "Bouldering", difficulty: "V0", description: "A 4m slab with polished bottom section" },
    { name: "Crooked Man", lat: 43.4218, lng: -89.7138, id: 12, type: "Bouldering", difficulty: "V2", description: "Short crimpy problem on overhung block" },
    { name: "Tombstone Rocks", lat: 43.4215, lng: -89.7135, id: 13, type: "Bouldering", difficulty: "V4", description: "Powerful moves with two-finger pocket topout" },
    { name: "Spin Cycle", lat: 43.4217, lng: -89.7137, id: 14, type: "Bouldering", difficulty: "V5", description: "4m overhang with dynamic drop-knee sequence" },
    { name: "Monolith Traverse", lat: 43.4219, lng: -89.7136, id: 15, type: "Bouldering", difficulty: "V6", description: "8m horizontal rail traverse" },
    { name: "The Core", lat: 43.4216, lng: -89.7139, id: 16, type: "Bouldering", difficulty: "V3", description: "Technical slab with minimal holds" },
    
    // Devil's Lake - Misery Rocks
    { name: "Solastalgia", lat: 43.4240, lng: -89.7320, id: 17, type: "Trad", difficulty: "5.6", description: "12m corner crack with hand jams" },
    { name: "Slab-o-Rama", lat: 43.4242, lng: -89.7322, id: 18, type: "Trad/TR", difficulty: "5.7", description: "20m slab with small edges" },
    { name: "Serenity Crack", lat: 43.4241, lng: -89.7321, id: 19, type: "Trad", difficulty: "5.5", description: "10m wide crack with offwidth kneebar crux" },
    { name: "Easy Money", lat: 43.4243, lng: -89.7323, id: 20, type: "Trad", difficulty: "5.8", description: "15m pocketed face" },
    { name: "Misery's End", lat: 43.4244, lng: -89.7324, id: 21, type: "Trad", difficulty: "5.9", description: "12m bulge with powerful lockoff" },
    
    // Hillbilly Hollow
    { name: "Zig-zag Crack", lat: 43.9763, lng: -89.5005, id: 22, type: "Trad/TR", difficulty: "5.10a", description: "12m splitter with sustained hand jams" },
    { name: "Swiss Cheese", lat: 43.9764, lng: -89.5006, id: 23, type: "Sport", difficulty: "5.8", description: "10m pocketed face, pumpy" },
    { name: "Area 51 Arete", lat: 43.9765, lng: -89.5007, id: 24, type: "Sport", difficulty: "5.12a", description: "12m overhanging arete" },
    { name: "Pasamead Crack", lat: 43.9762, lng: -89.5004, id: 25, type: "Trad", difficulty: "5.7", description: "10m offwidth with kneebar and fist jams" },
    { name: "Roof Job", lat: 43.9766, lng: -89.5008, id: 26, type: "Sport", difficulty: "5.11b", description: "8m roof with knee-bar to dyno crux" },
    { name: "Liberty Crack", lat: 43.9767, lng: -89.5009, id: 27, type: "Trad", difficulty: "5.9", description: "12m thin hand crack" },
    { name: "Hollow's Edge", lat: 43.9761, lng: -89.5003, id: 28, type: "Trad", difficulty: "5.6", description: "15m slab relying on smears and balance" },
    
    // Wisconsin Strip
    { name: "Outside Corner", lat: 45.6360, lng: -91.5260, id: 29, type: "Trad/TR", difficulty: "5.5", description: "20m corner/flake feature" },
    { name: "Lloyd's Lament", lat: 45.6361, lng: -91.5259, id: 30, type: "Trad", difficulty: "5.6", description: "15m hands crack with layback finish" },
    { name: "Cathuselum", lat: 45.6362, lng: -91.5258, id: 31, type: "Trad", difficulty: "5.7", description: "18m thin face with mono pocket crux" },
    { name: "Old Man", lat: 45.6363, lng: -91.5257, id: 32, type: "Trad", difficulty: "5.8", description: "12m bulge with sustained pull" },
    { name: "Time Warp", lat: 45.6364, lng: -91.5256, id: 33, type: "Trad", difficulty: "5.10a", description: "20m overhung face" },
    
    // Willow River State Park
    { name: "Bolt Ladder to Upper Deck", lat: 44.6279, lng: -92.2237, id: 34, type: "Sport", difficulty: "V-easy", description: "Fixed iron ladder then 5m slab" },
    { name: "Quit Your Day Job", lat: 44.6280, lng: -92.2238, id: 35, type: "Sport", difficulty: "5.10a", description: "12m overhung face with sharp crimps" },
    { name: "Drop Test", lat: 44.6281, lng: -92.2239, id: 36, type: "Sport", difficulty: "5.10-", description: "10m pocketed wall" },
    { name: "Guess and Check", lat: 44.6282, lng: -92.2240, id: 37, type: "Sport", difficulty: "5.9", description: "8m slab with single bolt" },
    
    // High Cliff State Park
    { name: "Solitude Boulder", lat: 44.1500, lng: -88.4350, id: 38, type: "Bouldering", difficulty: "V1", description: "3m overhung prow with mantle topout" },
    { name: "Face Time", lat: 44.1501, lng: -88.4351, id: 39, type: "Top-rope", difficulty: "5.9", description: "10m vertical face" },
    { name: "Cliffhanger", lat: 44.1502, lng: -88.4352, id: 40, type: "Top-rope", difficulty: "5.7", description: "8m crack/face combo" },
    { name: "Over and Out", lat: 44.1503, lng: -88.4353, id: 41, type: "Top-rope", difficulty: "5.8", description: "12m small roof with heel-hook exit" },
    
    // Interstate Park
    { name: "The Dalles Edge", lat: 45.3868, lng: -92.6572, id: 42, type: "Trad", difficulty: "5.7", description: "20m splitter with gear in flake crack" },
    { name: "River Groove", lat: 45.3869, lng: -92.6573, id: 43, type: "Trad", difficulty: "5.6", description: "15m wide crack" },
    { name: "Slide Project", lat: 45.3870, lng: -92.6574, id: 44, type: "Sport", difficulty: "5.8", description: "12m thin crimps" },
    { name: "Boulder Block", lat: 45.3871, lng: -92.6575, id: 45, type: "Bouldering", difficulty: "V3", description: "4m mantle problem" },
    { name: "Slickslides", lat: 45.3872, lng: -92.6576, id: 46, type: "Bouldering", difficulty: "V5", description: "3m slab with sloping holds" },
    
    // Governor Dodge State Park
    { name: "Qual Wall Groove", lat: 42.9085, lng: -90.0431, id: 47, type: "Trad", difficulty: "5.5", description: "15m narrow crack" },
    { name: "Camp Site Slab", lat: 42.9086, lng: -90.0432, id: 48, type: "Trad", difficulty: "5.6", description: "12m low-angle slab" },
    { name: "Forest Arete", lat: 42.9087, lng: -90.0433, id: 49, type: "Trad", difficulty: "5.7", description: "18m thin face" },
    { name: "Pine Overhang", lat: 42.9088, lng: -90.0434, id: 50, type: "Bouldering", difficulty: "V4", description: "2.5m roof problem" }
  ];

  // Enhanced fuzzy search function for comprehensive route matching
  const fuzzyMatch = (query: string, target: string) => {
    const queryLower = query.toLowerCase();
    const targetLower = target.toLowerCase();
    
    // Direct match
    if (targetLower.includes(queryLower)) return true;
    
    // Check for common climbing area misspellings and variations
    const variations = {
      "devils": ["devil's", "devils", "devil"],
      "devil": ["devil's", "devils", "devil"],
      "lake": ["lake", "lke"],
      "boxwood": ["boxwood", "boxwd"],
      "balanced": ["balanced", "balenced"],
      "rock": ["rock", "rok"],
      "peter": ["peter's", "peters", "peter"],
      "thoroughfare": ["thoroughfare", "thorofare"],
      "diagonal": ["diagonal", "diagnal"],
      "doorway": ["doorway", "dorway"],
      "surprise": ["surprise", "suprise"],
      "trust": ["trust", "trst"],
      "fund": ["fund", "fnd"],
      "slab": ["slab", "slb"],
      "crooked": ["crooked", "croked"],
      "tombstone": ["tombstone", "tombston"],
      "spin": ["spin", "spn"],
      "cycle": ["cycle", "cycl"],
      "monolith": ["monolith", "monolth"],
      "traverse": ["traverse", "travers"],
      "core": ["core", "cor"],
      "solastalgia": ["solastalgia", "solastgia"],
      "serenity": ["serenity", "serenaty"],
      "crack": ["crack", "crak"],
      "misery": ["misery", "misry"],
      "hillbilly": ["hillbilly", "hilbily"],
      "hollow": ["hollow", "holow"],
      "zigzag": ["zig-zag", "zigzag", "zigag"],
      "swiss": ["swiss", "swis"],
      "cheese": ["cheese", "chese"],
      "area": ["area", "ara"],
      "arete": ["arete", "aret"],
      "pasamead": ["pasamead", "pasamed"],
      "roof": ["roof", "rof"],
      "job": ["job", "jb"],
      "liberty": ["liberty", "liberti"],
      "edge": ["edge", "edg"],
      "wisconsin": ["wisconsin", "wisconsn"],
      "strip": ["strip", "strp"],
      "outside": ["outside", "outsid"],
      "corner": ["corner", "cornr"],
      "lloyd": ["lloyd's", "lloyds", "lloyd"],
      "lament": ["lament", "lamnt"],
      "cathuselum": ["cathuselum", "cathselum"],
      "old": ["old", "od"],
      "man": ["man", "mn"],
      "time": ["time", "tim"],
      "warp": ["warp", "wrp"],
      "willow": ["willow", "wilow"],
      "river": ["river", "rivr"],
      "bolt": ["bolt", "blt"],
      "ladder": ["ladder", "ladr"],
      "upper": ["upper", "uper"],
      "deck": ["deck", "dck"],
      "quit": ["quit", "qit"],
      "your": ["your", "yr"],
      "day": ["day", "dy"],
      "drop": ["drop", "drp"],
      "test": ["test", "tst"],
      "guess": ["guess", "gues"],
      "check": ["check", "chck"],
      "high": ["high", "hgh"],
      "cliff": ["cliff", "clif"],
      "solitude": ["solitude", "solitd"],
      "boulder": ["boulder", "bouldr"],
      "face": ["face", "fac"],
      "cliffhanger": ["cliffhanger", "clifhangr"],
      "over": ["over", "ovr"],
      "out": ["out", "ot"],
      "interstate": ["interstate", "interstat"],
      "park": ["park", "prk"],
      "dalles": ["dalles", "dales"],
      "groove": ["groove", "groov"],
      "slide": ["slide", "slid"],
      "project": ["project", "projct"],
      "block": ["block", "blck"],
      "slickslides": ["slickslides", "slicslides"],
      "governor": ["governor", "govrnr"],
      "dodge": ["dodge", "dodg"],
      "qual": ["qual", "qal"],
      "wall": ["wall", "wal"],
      "camp": ["camp", "cmp"],
      "site": ["site", "sit"],
      "forest": ["forest", "forst"],
      "pine": ["pine", "pin"],
      "overhang": ["overhang", "overhan"]
    };
    
    // Check variations
    for (const [key, vals] of Object.entries(variations)) {
      if (queryLower.includes(key)) {
        for (const val of vals) {
          if (targetLower.includes(val)) return true;
        }
      }
    }
    
    // Simple character distance check for typos
    if (Math.abs(queryLower.length - targetLower.length) <= 2) {
      let matches = 0;
      const minLength = Math.min(queryLower.length, targetLower.length);
      for (let i = 0; i < minLength; i++) {
        if (queryLower[i] === targetLower[i]) matches++;
      }
      return matches / minLength > 0.6;
    }
    
    return false;
  };
  
  // Generate search suggestions based on input
  const generateSearchSuggestions = (query: string) => {
    if (query.length === 0) {
      setSearchSuggestions([]);
      setShowSearchDropdown(false);
      return;
    }
    
    const suggestions = wisconsinClimbingAreas
      .filter(area => 
        area.name.toLowerCase().includes(query.toLowerCase()) ||
        area.type.toLowerCase().includes(query.toLowerCase()) ||
        area.difficulty.toLowerCase().includes(query.toLowerCase())
      )
      .map(area => area.name)
      .slice(0, 8); // Limit to 8 suggestions
    
    setSearchSuggestions(suggestions);
    setShowSearchDropdown(suggestions.length > 0);
  };

  // Handle search with map location update
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    generateSearchSuggestions(query);
    
    if (query.length > 2) {
      // Search Wisconsin climbing areas
      const matchingArea = wisconsinClimbingAreas.find(area => 
        fuzzyMatch(query, area.name)
      );
      
      if (matchingArea) {
        // Update map location to the found climbing area
        setUserCoordinates([matchingArea.lat, matchingArea.lng]);
      }
    }
  };

  // Handle suggestion selection
  const handleSuggestionSelect = (suggestion: string) => {
    setSearchQuery(suggestion);
    setShowSearchDropdown(false);
    setSearchSuggestions([]);
    
    // Find the selected area and update map
    const selectedArea = wisconsinClimbingAreas.find(area => area.name === suggestion);
    if (selectedArea) {
      setUserCoordinates([selectedArea.lat, selectedArea.lng]);
    }
  };

  // Get routes from API
  const { data: popularRoutes, isLoading } = useQuery<SavedRoute[]>({
    queryKey: ['/api/routes/popular'],
  });
  
  // Filter routes based on search query if provided
  const filteredRoutes = popularRoutes?.filter(route => {
    if (!searchQuery) return true;
    return fuzzyMatch(searchQuery, route.name) ||
           route.difficulty.toLowerCase().includes(searchQuery.toLowerCase()) ||
           route.routeType.toLowerCase().includes(searchQuery.toLowerCase());
  });
  
  // Calculate mock distances based on location
  const routesWithDistance = filteredRoutes?.map(route => {
    // In a real app, we would do actual distance calculations here
    if (userLocation) {
      // For the demo, assign mock distances based on route ID
      const fixedDistances = [1.2, 3.5, 0.8, 5.2, 2.7];
      const distance = fixedDistances[route.id % fixedDistances.length];
      return {...route, distance};
    }
    return route;
  });
  
  const handleRouteClick = (route: SavedRoute) => {
    setSelectedRoute(route);
    setAnalysisVisible(true);
  };
  
  const closeAnalysis = () => {
    setAnalysisVisible(false);
    setSelectedRoute(null);
  };

  return (
    <div className="main-content p-4 pb-20 space-y-4">
      {/* Search and filter section */}
      <div className="flex flex-col space-y-3">
        <div className="flex space-x-2">
          <div className="flex-1 relative">
            <Input
              type="text"
              placeholder="Search routes or locations (try: devils lake, rib mountain)"
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => {
                if (searchQuery.length > 0) {
                  generateSearchSuggestions(searchQuery);
                }
              }}
              onBlur={() => {
                // Delay hiding dropdown to allow for clicks
                setTimeout(() => setShowSearchDropdown(false), 200);
              }}
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400 dark:text-gray-300" />
            
            {/* Autocomplete dropdown */}
            {showSearchDropdown && searchSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-y-auto">
                {searchSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                    onClick={() => handleSuggestionSelect(suggestion)}
                  >
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">{suggestion}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button 
            className={`bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 p-2 rounded-lg ${showFilters ? 'bg-primary/20 dark:bg-primary/20' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className={`h-5 w-5 ${showFilters ? 'text-primary' : ''}`} />
          </Button>
        </div>
        
        {/* Expandable filters */}
        {showFilters && (
          <Card className="p-3 animate-in fade-in zoom-in-95 duration-200">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Difficulty</label>
                <select 
                  className="w-full p-2 rounded-md border bg-background"
                  value={difficultyFilter || ''}
                  onChange={(e) => setDifficultyFilter(e.target.value || null)}
                >
                  <option value="">All Difficulties</option>
                  <option value="beginner">Beginner (V0-V2)</option>
                  <option value="intermediate">Intermediate (V3-V5)</option>
                  <option value="advanced">Advanced (V6-V8)</option>
                  <option value="expert">Expert (V9+)</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-1 block">Type</label>
                <select 
                  className="w-full p-2 rounded-md border bg-background"
                  value={routeTypeFilter || ''}
                  onChange={(e) => setRouteTypeFilter(e.target.value || null)}
                >
                  <option value="">All Types</option>
                  <option value="Bouldering">Bouldering</option>
                  <option value="Sport">Sport Climbing</option>
                  <option value="Trad">Trad Climbing</option>
                  <option value="Top Rope">Top Rope</option>
                  <option value="Multi-pitch">Multi-pitch</option>
                  <option value="gym">Climbing Gyms</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end mt-3">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  setDifficultyFilter(null);
                  setRouteTypeFilter(null);
                }}
                className="mr-2"
              >
                Reset
              </Button>
              <Button 
                size="sm"
                onClick={() => {
                  // Apply filters and close
                  toast({
                    title: "Filters Applied",
                    description: "Showing filtered climbing routes"
                  });
                  setShowFilters(false);
                }}
              >
                Apply Filters
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-4 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
        <Button 
          variant={activeTab === "nearby" ? "default" : "ghost"}
          onClick={() => setActiveTab("nearby")}
          className="flex-1"
        >
          Nearby Routes
        </Button>
        <Button 
          variant={activeTab === "dream" ? "default" : "ghost"}
          onClick={() => setActiveTab("dream")}
          className="flex-1"
        >
          Dream Routes ({dreamRoutes.length})
        </Button>
      </div>
      
      {/* Content based on active tab */}
      {activeTab === "nearby" && (
        <>
          {/* Location Header */}
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-xl font-bold mb-1">
                {userCity || userLocation ? (
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 mr-1 text-primary" />
                    {userCity || userLocation}
                  </div>
                ) : (
                  "Climbing Areas"
                )}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {userCity || userLocation 
                  ? "Pan and zoom the map to explore climbing spots near you" 
                  : "Set your location to find nearby climbing areas"}
              </p>
            </div>
            
            <Link href="/profile">
              <Button size="sm" className="bg-primary/90 hover:bg-primary text-white flex items-center gap-1">
                {userCity || userLocation ? (
                  <>
                    <LocateFixed className="h-4 w-4" /> Update Location
                  </>
                ) : (
                  "Set My Location"
                )}
              </Button>
            </Link>
          </div>
        </>
      )}

      {activeTab === "dream" && (
        <div className="mb-4">
          <h2 className="text-xl font-bold mb-1">Dream Routes</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Routes you want to climb in the future
          </p>
        </div>
      )}
      
      {/* Interactive Map - only show for nearby tab */}
      {activeTab === "nearby" && (
        <div className="mb-6 relative z-0 h-96 w-full">
          <MapView 
            userCity={userCity || undefined}
            userCoordinates={userCoordinates || undefined}
            difficultyFilter={difficultyFilter}
            routeTypeFilter={routeTypeFilter}
          />
        </div>
      )}
      
      {/* Section headers */}
      {activeTab === "nearby" && (
        <h3 className="font-bold text-lg mb-4">
          {userCity || userLocation ? `Routes Near ${userCity || userLocation}` : 'Popular Routes'}
        </h3>
      )}
      
      {/* Nearby Routes Tab Content */}
      {activeTab === "nearby" && (
        <>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => (
                <Card key={i} className="flex bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow">
                  <Skeleton className="w-24 h-24" />
                  <CardContent className="p-3 flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <Skeleton className="h-4 w-32 mb-1" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                      <Skeleton className="h-6 w-12 rounded-full" />
                    </div>
                    <div className="flex items-center mt-2">
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : routesWithDistance && routesWithDistance.length > 0 ? (
            <div className="space-y-3">
              {routesWithDistance.map((route) => (
                <div 
                  key={route.id}
                  className="flex bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow cursor-pointer"
                  onClick={() => handleRouteClick(route)}
                >
                  <img 
                    src={route.image} 
                    alt={route.name}
                    className="w-24 h-24 object-cover" 
                  />
                  <div className="p-3 flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium">{route.name}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {route.distance ? `${route.distance} miles away` : userLocation ? 'Distance unavailable' : 'Set location to see distance'}
                        </p>
                      </div>
                      <div className="pill bg-gray-100 dark:bg-gray-700 text-primary text-xs">{route.difficulty}</div>
                    </div>
                    <div className="flex items-center mt-2 text-sm">
                      <svg className="h-4 w-4 text-warning fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                      </svg>
                      <span className="ml-1">4.8</span>
                      <span className="mx-2 text-gray-300 dark:text-gray-600">|</span>
                      <span>{route.holds.length} holds</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Card className="p-6 text-center">
              <p className="text-gray-500 mb-4">
                {searchQuery ? 'No routes match your search' : userLocation ? 'No routes found in your area' : 'No nearby routes found'}
              </p>
              <Link href="/camera">
                <Button variant="default">
                  Analyze a New Route
                </Button>
              </Link>
            </Card>
          )}
        </>
      )}

      {/* Dream Routes Tab Content */}
      {activeTab === "dream" && (
        <>
          {dreamRoutes.length > 0 ? (
            <div className="space-y-3">
              {dreamRoutes.map((route) => (
                <div 
                  key={route.id}
                  className="flex bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow cursor-pointer"
                  onClick={() => window.location.href = `/route-detail?id=${route.id}`}
                >
                  <img 
                    src={route.image} 
                    alt={route.name}
                    className="w-24 h-24 object-cover" 
                  />
                  <div className="p-3 flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium">{route.name}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {route.location}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Added: {new Date(route.addedDate).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="pill bg-gray-100 dark:bg-gray-700 text-primary text-xs">{route.difficulty}</div>
                    </div>
                    <div className="flex items-center mt-2 text-sm">
                      <span className="text-gray-600 dark:text-gray-400">{route.type}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Card className="p-6 text-center">
              <div className="mb-4">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <p className="text-gray-500 mb-4">
                No dream routes yet! Start exploring climbing locations and add routes you want to climb.
              </p>
              <div className="flex space-x-2 justify-center">
                <Button variant="outline" onClick={() => setActiveTab("nearby")}>
                  Explore Routes
                </Button>
                <Link href="/camera">
                  <Button variant="default">
                    Analyze a Route
                  </Button>
                </Link>
              </div>
            </Card>
          )}
        </>
      )}
      
      {selectedRoute && (
        <RouteAnalysisSheet
          analysis={selectedRoute}
          image={selectedRoute.image}
          onClose={closeAnalysis}
          visible={analysisVisible}
        />
      )}
    </div>
  );
};

export default Routes;
