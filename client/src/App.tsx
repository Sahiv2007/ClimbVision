import React, { useState, useEffect } from "react";

// Simple Landing Page
function LandingPage({ onAuthenticate }: { onAuthenticate: (mode: string) => void }) {
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "system-ui, -apple-system, sans-serif"
    }}>
      <div style={{
        background: "white",
        padding: "40px",
        borderRadius: "16px",
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
        maxWidth: "400px",
        width: "90%",
        textAlign: "center"
      }}>
        <h1 style={{
          fontSize: "32px",
          fontWeight: "bold",
          color: "#1f2937",
          marginBottom: "16px"
        }}>
          🧗 Climbing Route Analyzer
        </h1>
        
        <p style={{
          color: "#6b7280",
          marginBottom: "32px",
          fontSize: "16px"
        }}>
          AI-powered climbing route analysis and community platform
        </p>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <button
            onClick={() => onAuthenticate("authenticated")}
            style={{
              backgroundColor: "#3b82f6",
              color: "white",
              padding: "12px 24px",
              borderRadius: "8px",
              border: "none",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "background-color 0.2s"
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#2563eb"}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#3b82f6"}
          >
            Sign In / Sign Up
          </button>
          
          <button
            onClick={() => onAuthenticate("guest")}
            style={{
              backgroundColor: "#6b7280",
              color: "white",
              padding: "12px 24px",
              borderRadius: "8px",
              border: "none",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer",
              transition: "background-color 0.2s"
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = "#4b5563"}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = "#6b7280"}
          >
            Continue as Guest
          </button>
        </div>
        
        <div style={{
          marginTop: "32px",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "16px",
          fontSize: "14px",
          color: "#6b7280"
        }}>
          <div>📸 AI Route Analysis</div>
          <div>🗺️ Route Discovery</div>
          <div>👥 Community Features</div>
          <div>📊 Progress Tracking</div>
        </div>
      </div>
    </div>
  );
}

// Main Dashboard
function Dashboard({ authMode, onLogout }: { authMode: string; onLogout: () => void }) {
  const [currentPage, setCurrentPage] = useState("home");

  const menuItems = [
    { id: "home", label: "🏠 Home", icon: "🏠" },
    { id: "camera", label: "📸 Camera", icon: "📸" },
    { id: "routes", label: "🗺️ Routes", icon: "🗺️" },
    { id: "library", label: "📚 Library", icon: "📚" },
    { id: "profile", label: "👤 Profile", icon: "👤" }
  ];

  const renderContent = () => {
    switch (currentPage) {
      case "home":
        return (
          <div style={{ padding: "24px" }}>
            <h2 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "16px", color: "#1f2937" }}>
              Welcome to Climbing Route Analyzer
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "16px" }}>
              <div style={{
                background: "white",
                padding: "24px",
                borderRadius: "12px",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
              }}>
                <h3 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "8px", color: "#1f2937" }}>
                  📸 AI Route Analysis
                </h3>
                <p style={{ color: "#6b7280", marginBottom: "16px" }}>
                  Take photos of climbing walls and get instant AI-powered analysis with difficulty ratings.
                </p>
                <button
                  onClick={() => setCurrentPage("camera")}
                  style={{
                    backgroundColor: "#3b82f6",
                    color: "white",
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: "none",
                    cursor: "pointer"
                  }}
                >
                  Start Analysis
                </button>
              </div>
              
              <div style={{
                background: "white",
                padding: "24px",
                borderRadius: "12px",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
              }}>
                <h3 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "8px", color: "#1f2937" }}>
                  🗺️ Discover Routes
                </h3>
                <p style={{ color: "#6b7280", marginBottom: "16px" }}>
                  Find climbing routes and gyms near you with detailed information and community reviews.
                </p>
                <button
                  onClick={() => setCurrentPage("routes")}
                  style={{
                    backgroundColor: "#10b981",
                    color: "white",
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: "none",
                    cursor: "pointer"
                  }}
                >
                  Explore Routes
                </button>
              </div>
            </div>
            
            {authMode === "guest" && (
              <div style={{
                marginTop: "24px",
                padding: "16px",
                backgroundColor: "#fef3c7",
                borderRadius: "8px",
                border: "1px solid #f59e0b"
              }}>
                <p style={{ color: "#92400e", fontSize: "14px" }}>
                  You're using guest mode. Sign up to save your progress and access all features!
                </p>
              </div>
            )}
          </div>
        );
      
      case "camera":
        return (
          <div style={{ padding: "24px" }}>
            <h2 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "16px", color: "#1f2937" }}>
              📸 Route Analysis Camera
            </h2>
            <div style={{
              background: "white",
              padding: "32px",
              borderRadius: "12px",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              textAlign: "center"
            }}>
              <div style={{
                width: "100%",
                height: "300px",
                backgroundColor: "#f3f4f6",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: "16px",
                border: "2px dashed #d1d5db"
              }}>
                <div>
                  <div style={{ fontSize: "48px", marginBottom: "8px" }}>📸</div>
                  <p style={{ color: "#6b7280" }}>Camera view will appear here</p>
                  <p style={{ color: "#9ca3af", fontSize: "14px" }}>Take a photo of a climbing wall to analyze</p>
                </div>
              </div>
              <button style={{
                backgroundColor: "#3b82f6",
                color: "white",
                padding: "12px 24px",
                borderRadius: "8px",
                border: "none",
                fontSize: "16px",
                cursor: "pointer"
              }}>
                Capture & Analyze Route
              </button>
            </div>
          </div>
        );
      
      case "routes":
        return (
          <div style={{ padding: "24px" }}>
            <h2 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "16px", color: "#1f2937" }}>
              🗺️ Climbing Routes
            </h2>
            <div style={{ display: "grid", gap: "16px" }}>
              {[
                { name: "Devil's Lake - Balanced Rock", difficulty: "V4", type: "Bouldering", location: "Wisconsin" },
                { name: "Joshua Tree - Intersection Rock", difficulty: "5.7", type: "Sport", location: "California" },
                { name: "Red Rocks - Calico Hills", difficulty: "V6", type: "Bouldering", location: "Nevada" }
              ].map((route, index) => (
                <div key={index} style={{
                  background: "white",
                  padding: "20px",
                  borderRadius: "12px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
                }}>
                  <h3 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "8px", color: "#1f2937" }}>
                    {route.name}
                  </h3>
                  <div style={{ display: "flex", gap: "16px", marginBottom: "8px" }}>
                    <span style={{ color: "#dc2626", fontWeight: "600" }}>{route.difficulty}</span>
                    <span style={{ color: "#6b7280" }}>{route.type}</span>
                    <span style={{ color: "#6b7280" }}>{route.location}</span>
                  </div>
                  <button style={{
                    backgroundColor: "#10b981",
                    color: "white",
                    padding: "6px 12px",
                    borderRadius: "6px",
                    border: "none",
                    fontSize: "14px",
                    cursor: "pointer"
                  }}>
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      
      default:
        return (
          <div style={{ padding: "24px", textAlign: "center" }}>
            <h2 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "16px", color: "#1f2937" }}>
              {menuItems.find(item => item.id === currentPage)?.label || "Page"}
            </h2>
            <p style={{ color: "#6b7280" }}>This feature is coming soon!</p>
          </div>
        );
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      {/* Sidebar */}
      <div style={{
        width: "250px",
        backgroundColor: "#1f2937",
        color: "white",
        padding: "20px",
        display: "flex",
        flexDirection: "column"
      }}>
        <h1 style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "32px" }}>
          🧗 Climbing App
        </h1>
        
        <nav style={{ flex: 1 }}>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id)}
              style={{
                width: "100%",
                padding: "12px 16px",
                marginBottom: "8px",
                backgroundColor: currentPage === item.id ? "#3b82f6" : "transparent",
                color: "white",
                border: "none",
                borderRadius: "8px",
                textAlign: "left",
                cursor: "pointer",
                fontSize: "16px",
                transition: "background-color 0.2s"
              }}
              onMouseOver={(e) => {
                if (currentPage !== item.id) {
                  e.currentTarget.style.backgroundColor = "#374151";
                }
              }}
              onMouseOut={(e) => {
                if (currentPage !== item.id) {
                  e.currentTarget.style.backgroundColor = "transparent";
                }
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
        
        <div style={{ marginTop: "auto", paddingTop: "20px", borderTop: "1px solid #374151" }}>
          <p style={{ fontSize: "14px", color: "#9ca3af", marginBottom: "8px" }}>
            {authMode === "guest" ? "Guest User" : "Signed In"}
          </p>
          <button
            onClick={onLogout}
            style={{
              width: "100%",
              padding: "8px 16px",
              backgroundColor: "#dc2626",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "14px"
            }}
          >
            {authMode === "guest" ? "Exit Guest Mode" : "Sign Out"}
          </button>
        </div>
      </div>
      
      {/* Main Content */}
      <div style={{ flex: 1, backgroundColor: "#f9fafb", overflow: "auto" }}>
        {renderContent()}
      </div>
    </div>
  );
}

// Main App Component
function App() {
  const [authMode, setAuthMode] = useState<string | null>(null);

  useEffect(() => {
    const savedMode = localStorage.getItem("authMode");
    setAuthMode(savedMode);
  }, []);

  const handleAuthenticate = (mode: string) => {
    localStorage.setItem("authMode", mode);
    setAuthMode(mode);
  };

  const handleLogout = () => {
    localStorage.removeItem("authMode");
    setAuthMode(null);
  };

  if (!authMode) {
    return <LandingPage onAuthenticate={handleAuthenticate} />;
  }

  return <Dashboard authMode={authMode} onLogout={handleLogout} />;
}

export default App;