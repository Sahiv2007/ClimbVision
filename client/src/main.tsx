import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

// Simple React component without JSX transform issues
function App() {
  const [authMode, setAuthMode] = React.useState(null);

  const handleAuth = (mode) => {
    localStorage.setItem("authMode", mode);
    setAuthMode(mode);
  };

  const handleLogout = () => {
    localStorage.removeItem("authMode");
    setAuthMode(null);
  };

  React.useEffect(() => {
    setAuthMode(localStorage.getItem("authMode"));
  }, []);

  if (!authMode) {
    return React.createElement("div", {
      style: {
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, -apple-system, sans-serif"
      }
    }, 
      React.createElement("div", {
        style: {
          background: "white",
          padding: "40px",
          borderRadius: "16px",
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
          maxWidth: "400px",
          width: "90%",
          textAlign: "center"
        }
      },
        React.createElement("h1", {
          style: {
            fontSize: "32px",
            fontWeight: "bold",
            color: "#1f2937",
            marginBottom: "16px"
          }
        }, "🧗 Climbing Route Analyzer"),
        React.createElement("p", {
          style: {
            color: "#6b7280",
            marginBottom: "32px",
            fontSize: "16px"
          }
        }, "AI-powered climbing route analysis and community platform"),
        React.createElement("div", {
          style: { display: "flex", flexDirection: "column", gap: "16px" }
        },
          React.createElement("button", {
            onClick: () => handleAuth("authenticated"),
            style: {
              backgroundColor: "#3b82f6",
              color: "white",
              padding: "12px 24px",
              borderRadius: "8px",
              border: "none",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer"
            }
          }, "Sign In / Sign Up"),
          React.createElement("button", {
            onClick: () => handleAuth("guest"),
            style: {
              backgroundColor: "#6b7280",
              color: "white",
              padding: "12px 24px",
              borderRadius: "8px",
              border: "none",
              fontSize: "16px",
              fontWeight: "600",
              cursor: "pointer"
            }
          }, "Continue as Guest")
        )
      )
    );
  }

  // Dashboard for authenticated users
  const [currentPage, setCurrentPage] = React.useState("home");
  
  const menuItems = [
    { id: "home", label: "🏠 Home" },
    { id: "camera", label: "📸 Camera" },
    { id: "routes", label: "🗺️ Routes" },
    { id: "library", label: "📚 Library" },
    { id: "profile", label: "👤 Profile" }
  ];

  const renderContent = () => {
    if (currentPage === "home") {
      return React.createElement("div", { style: { padding: "24px" } },
        React.createElement("h2", {
          style: { fontSize: "24px", fontWeight: "bold", marginBottom: "16px", color: "#1f2937" }
        }, "Welcome to Climbing Route Analyzer"),
        React.createElement("div", {
          style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "16px" }
        },
          React.createElement("div", {
            style: {
              background: "white",
              padding: "24px",
              borderRadius: "12px",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
            }
          },
            React.createElement("h3", {
              style: { fontSize: "18px", fontWeight: "600", marginBottom: "8px", color: "#1f2937" }
            }, "📸 AI Route Analysis"),
            React.createElement("p", {
              style: { color: "#6b7280", marginBottom: "16px" }
            }, "Take photos of climbing walls and get instant AI-powered analysis."),
            React.createElement("button", {
              onClick: () => setCurrentPage("camera"),
              style: {
                backgroundColor: "#3b82f6",
                color: "white",
                padding: "8px 16px",
                borderRadius: "6px",
                border: "none",
                cursor: "pointer"
              }
            }, "Start Analysis")
          ),
          React.createElement("div", {
            style: {
              background: "white",
              padding: "24px",
              borderRadius: "12px",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
            }
          },
            React.createElement("h3", {
              style: { fontSize: "18px", fontWeight: "600", marginBottom: "8px", color: "#1f2937" }
            }, "🗺️ Discover Routes"),
            React.createElement("p", {
              style: { color: "#6b7280", marginBottom: "16px" }
            }, "Find climbing routes and gyms near you with detailed information."),
            React.createElement("button", {
              onClick: () => setCurrentPage("routes"),
              style: {
                backgroundColor: "#10b981",
                color: "white",
                padding: "8px 16px",
                borderRadius: "6px",
                border: "none",
                cursor: "pointer"
              }
            }, "Explore Routes")
          )
        ),
        authMode === "guest" ? React.createElement("div", {
          style: {
            marginTop: "24px",
            padding: "16px",
            backgroundColor: "#fef3c7",
            borderRadius: "8px",
            border: "1px solid #f59e0b"
          }
        }, React.createElement("p", {
          style: { color: "#92400e", fontSize: "14px" }
        }, "You're using guest mode. Sign up to save your progress!")) : null
      );
    }
    
    if (currentPage === "camera") {
      return React.createElement("div", { style: { padding: "24px" } },
        React.createElement("h2", {
          style: { fontSize: "24px", fontWeight: "bold", marginBottom: "16px", color: "#1f2937" }
        }, "📸 Route Analysis Camera"),
        React.createElement("div", {
          style: {
            background: "white",
            padding: "32px",
            borderRadius: "12px",
            boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
            textAlign: "center"
          }
        },
          React.createElement("div", {
            style: {
              width: "100%",
              height: "300px",
              backgroundColor: "#f3f4f6",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "16px",
              border: "2px dashed #d1d5db"
            }
          }, React.createElement("div", {},
            React.createElement("div", { style: { fontSize: "48px", marginBottom: "8px" } }, "📸"),
            React.createElement("p", { style: { color: "#6b7280" } }, "Camera view will appear here"),
            React.createElement("p", { style: { color: "#9ca3af", fontSize: "14px" } }, "Take a photo of a climbing wall to analyze")
          )),
          React.createElement("button", {
            style: {
              backgroundColor: "#3b82f6",
              color: "white",
              padding: "12px 24px",
              borderRadius: "8px",
              border: "none",
              fontSize: "16px",
              cursor: "pointer"
            }
          }, "Capture & Analyze Route")
        )
      );
    }
    
    if (currentPage === "routes") {
      const routes = [
        { name: "Devil's Lake - Balanced Rock", difficulty: "V4", type: "Bouldering", location: "Wisconsin" },
        { name: "Joshua Tree - Intersection Rock", difficulty: "5.7", type: "Sport", location: "California" },
        { name: "Red Rocks - Calico Hills", difficulty: "V6", type: "Bouldering", location: "Nevada" }
      ];
      
      return React.createElement("div", { style: { padding: "24px" } },
        React.createElement("h2", {
          style: { fontSize: "24px", fontWeight: "bold", marginBottom: "16px", color: "#1f2937" }
        }, "🗺️ Climbing Routes"),
        React.createElement("div", { style: { display: "grid", gap: "16px" } },
          ...routes.map((route, index) => 
            React.createElement("div", {
              key: index,
              style: {
                background: "white",
                padding: "20px",
                borderRadius: "12px",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"
              }
            },
              React.createElement("h3", {
                style: { fontSize: "18px", fontWeight: "600", marginBottom: "8px", color: "#1f2937" }
              }, route.name),
              React.createElement("div", {
                style: { display: "flex", gap: "16px", marginBottom: "8px" }
              },
                React.createElement("span", { style: { color: "#dc2626", fontWeight: "600" } }, route.difficulty),
                React.createElement("span", { style: { color: "#6b7280" } }, route.type),
                React.createElement("span", { style: { color: "#6b7280" } }, route.location)
              ),
              React.createElement("button", {
                style: {
                  backgroundColor: "#10b981",
                  color: "white",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  border: "none",
                  fontSize: "14px",
                  cursor: "pointer"
                }
              }, "View Details")
            )
          )
        )
      );
    }
    
    return React.createElement("div", {
      style: { padding: "24px", textAlign: "center" }
    },
      React.createElement("h2", {
        style: { fontSize: "24px", fontWeight: "bold", marginBottom: "16px", color: "#1f2937" }
      }, menuItems.find(item => item.id === currentPage)?.label || "Page"),
      React.createElement("p", { style: { color: "#6b7280" } }, "This feature is coming soon!")
    );
  };

  return React.createElement("div", {
    style: { display: "flex", height: "100vh", fontFamily: "system-ui, -apple-system, sans-serif" }
  },
    // Sidebar
    React.createElement("div", {
      style: {
        width: "250px",
        backgroundColor: "#1f2937",
        color: "white",
        padding: "20px",
        display: "flex",
        flexDirection: "column"
      }
    },
      React.createElement("h1", {
        style: { fontSize: "20px", fontWeight: "bold", marginBottom: "32px" }
      }, "🧗 Climbing App"),
      React.createElement("nav", { style: { flex: 1 } },
        ...menuItems.map(item =>
          React.createElement("button", {
            key: item.id,
            onClick: () => setCurrentPage(item.id),
            style: {
              width: "100%",
              padding: "12px 16px",
              marginBottom: "8px",
              backgroundColor: currentPage === item.id ? "#3b82f6" : "transparent",
              color: "white",
              border: "none",
              borderRadius: "8px",
              textAlign: "left",
              cursor: "pointer",
              fontSize: "16px"
            }
          }, item.label)
        )
      ),
      React.createElement("div", {
        style: { marginTop: "auto", paddingTop: "20px", borderTop: "1px solid #374151" }
      },
        React.createElement("p", {
          style: { fontSize: "14px", color: "#9ca3af", marginBottom: "8px" }
        }, authMode === "guest" ? "Guest User" : "Signed In"),
        React.createElement("button", {
          onClick: handleLogout,
          style: {
            width: "100%",
            padding: "8px 16px",
            backgroundColor: "#dc2626",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "14px"
          }
        }, authMode === "guest" ? "Exit Guest Mode" : "Sign Out")
      )
    ),
    // Main Content
    React.createElement("div", {
      style: { flex: 1, backgroundColor: "#f9fafb", overflow: "auto" }
    }, renderContent())
  );
}

const root = createRoot(document.getElementById("root"));
root.render(React.createElement(App));
