// Firebase Auth Implementation
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendEmailVerification,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';

// Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app`,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Global variables
let currentUser = null;
let isGuest = false;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  loadCSS();
  checkAuthState();
  setupAuthListeners();
});

function loadCSS() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/styles.css';
  document.head.appendChild(link);
}

function checkAuthState() {
  onAuthStateChanged(auth, (user) => {
    if (user && user.emailVerified) {
      currentUser = user;
      showDashboard();
    } else if (localStorage.getItem('guestMode') === 'true') {
      isGuest = true;
      showDashboard();
    } else {
      showLandingPage();
    }
  });
}

function showLandingPage() {
  const container = document.getElementById('root');
  container.innerHTML = `
    <div class="landing-container">
      <h1 class="landing-title">Rock Climbing Route Analyzer</h1>
      <p class="landing-description">
        AI-powered climbing route analysis application. Upload photos of climbing routes to get detailed analysis, difficulty ratings, and technique recommendations.
      </p>
      
      <div class="auth-buttons">
        <button id="loginBtn" class="btn btn-primary">Login</button>
        <button id="signupBtn" class="btn btn-success">Sign Up</button>
        <button id="guestBtn" class="btn btn-secondary">View as Guest</button>
      </div>
      
      <div class="features-section">
        <h3 class="features-title">Features</h3>
        <ul class="features-list">
          <li>📸 AI route analysis from photos</li>
          <li>🧗 Difficulty grade estimation</li>
          <li>🎯 Hold identification and sequence mapping</li>
          <li>📍 Climbing location discovery</li>
          <li>⭐ Community ratings and reviews</li>
          <li>📊 Personal climbing statistics</li>
        </ul>
      </div>
    </div>

    <!-- Login Modal -->
    <div id="loginModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <span class="close" data-modal="loginModal">&times;</span>
          <h2 class="modal-title">Login</h2>
        </div>
        <form id="loginForm">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" id="loginEmail" class="form-input" required>
          </div>
          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" id="loginPassword" class="form-input" required>
          </div>
          <button type="submit" class="btn btn-primary form-submit">
            <span class="btn-text">Login</span>
            <span class="spinner" style="display: none;"></span>
          </button>
        </form>
        <div class="divider"><span>or</span></div>
        <button id="googleLoginBtn" class="btn btn-google form-submit">
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>
      </div>
    </div>

    <!-- Sign Up Modal -->
    <div id="signupModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <span class="close" data-modal="signupModal">&times;</span>
          <h2 class="modal-title">Sign Up</h2>
        </div>
        <form id="signupForm">
          <div class="form-group">
            <label class="form-label">Email</label>
            <input type="email" id="signupEmail" class="form-input" required>
          </div>
          <div class="form-group">
            <label class="form-label">Password</label>
            <input type="password" id="signupPassword" class="form-input" required minlength="6">
          </div>
          <div class="form-group">
            <label class="form-label">Confirm Password</label>
            <input type="password" id="confirmPassword" class="form-input" required minlength="6">
          </div>
          <button type="submit" class="btn btn-success form-submit">
            <span class="btn-text">Sign Up</span>
            <span class="spinner" style="display: none;"></span>
          </button>
        </form>
        <div class="divider"><span>or</span></div>
        <button id="googleSignupBtn" class="btn btn-google form-submit">
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>
      </div>
    </div>
  `;
}

function setupAuthListeners() {
  document.addEventListener('click', (e) => {
    const target = e.target;
    
    // Modal controls
    if (target.id === 'loginBtn') {
      showModal('loginModal');
    } else if (target.id === 'signupBtn') {
      showModal('signupModal');
    } else if (target.id === 'guestBtn') {
      enterGuestMode();
    } else if (target.classList.contains('close')) {
      hideModal(target.dataset.modal);
    } else if (target.classList.contains('modal')) {
      hideModal(target.id);
    }
    
    // Google auth buttons
    if (target.id === 'googleLoginBtn' || target.id === 'googleSignupBtn') {
      handleGoogleAuth(target);
    }
    
    // Dashboard navigation
    if (target.classList.contains('nav-link')) {
      handleNavigation(target);
    }
    
    // Sign out
    if (target.id === 'signoutBtn') {
      handleSignOut();
    }
    
    // Exit guest mode
    if (target.id === 'exitGuestBtn') {
      exitGuestMode();
    }
  });

  // Form submissions
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'loginForm') {
      e.preventDefault();
      handleLogin(e.target);
    } else if (e.target.id === 'signupForm') {
      e.preventDefault();
      handleSignup(e.target);
    }
  });
}

function showModal(modalId) {
  document.getElementById(modalId).style.display = 'block';
}

function hideModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

async function handleLogin(form) {
  const email = form.querySelector('#loginEmail').value;
  const password = form.querySelector('#loginPassword').value;
  const button = form.querySelector('button[type="submit"]');
  
  setLoading(button, true);
  
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    if (!userCredential.user.emailVerified) {
      showToast('Please verify your email before logging in', 'error');
      await signOut(auth);
      return;
    }
    showToast('Login successful!', 'success');
    hideModal('loginModal');
  } catch (error) {
    showToast(getAuthErrorMessage(error.code), 'error');
  } finally {
    setLoading(button, false);
  }
}

async function handleSignup(form) {
  const email = form.querySelector('#signupEmail').value;
  const password = form.querySelector('#signupPassword').value;
  const confirmPassword = form.querySelector('#confirmPassword').value;
  const button = form.querySelector('button[type="submit"]');
  
  if (password !== confirmPassword) {
    showToast('Passwords do not match', 'error');
    return;
  }
  
  setLoading(button, true);
  
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await sendEmailVerification(userCredential.user);
    showToast('Account created! Please check your email for verification.', 'success');
    hideModal('signupModal');
    await signOut(auth);
  } catch (error) {
    showToast(getAuthErrorMessage(error.code), 'error');
  } finally {
    setLoading(button, false);
  }
}

async function handleGoogleAuth(button) {
  setLoading(button, true);
  
  try {
    const result = await signInWithPopup(auth, googleProvider);
    showToast('Login successful!', 'success');
    hideModal('loginModal');
    hideModal('signupModal');
  } catch (error) {
    showToast(getAuthErrorMessage(error.code), 'error');
  } finally {
    setLoading(button, false);
  }
}

function enterGuestMode() {
  localStorage.setItem('guestMode', 'true');
  isGuest = true;
  showDashboard();
}

function exitGuestMode() {
  localStorage.removeItem('guestMode');
  isGuest = false;
  showLandingPage();
}

async function handleSignOut() {
  try {
    await signOut(auth);
    localStorage.removeItem('guestMode');
    showToast('Signed out successfully', 'success');
    showLandingPage();
  } catch (error) {
    showToast('Error signing out', 'error');
  }
}

function showDashboard() {
  const container = document.getElementById('root');
  const userName = currentUser ? (currentUser.displayName || currentUser.email) : 'Guest';
  const userInitial = userName.charAt(0).toUpperCase();
  
  container.innerHTML = `
    <div style="min-height: 100vh; background: linear-gradient(135deg, #0d1117 0%, #161b22 100%);">
      <!-- Header with navigation -->
      <header style="background: linear-gradient(135deg, #161b22, #0d1117); border-bottom: 1px solid #30363d; box-shadow: 0 2px 8px rgba(0,0,0,0.3); padding: 0 20px;">
        <div style="max-width: 1200px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 64px;">
          <div style="display: flex; align-items: center; gap: 40px;">
            <h1 style="color: #58a6ff; font-size: 1.5rem; font-weight: 700; margin: 0; text-shadow: 0 0 10px rgba(88, 166, 255, 0.3);">Route Analyzer</h1>
            <nav style="display: flex; gap: 30px;">
              <a href="#" class="nav-link active" data-page="home" style="color: #2ea043; text-decoration: none; font-weight: 500; padding: 8px 0; border-bottom: 2px solid #2ea043;">Home</a>
              <a href="#" class="nav-link" data-page="camera" style="color: #8b949e; text-decoration: none; font-weight: 500; padding: 8px 0;">Camera</a>
              <a href="#" class="nav-link" data-page="routes" style="color: #8b949e; text-decoration: none; font-weight: 500; padding: 8px 0;">Routes</a>
              <a href="#" class="nav-link" data-page="library" style="color: #8b949e; text-decoration: none; font-weight: 500; padding: 8px 0;">Library</a>
              <a href="#" class="nav-link" data-page="qa" style="color: #8b949e; text-decoration: none; font-weight: 500; padding: 8px 0;">Q&A</a>
            </nav>
          </div>
          
          <div style="display: flex; align-items: center; gap: 15px;">
            ${isGuest ? `
              <div style="background: linear-gradient(135deg, #161b22, #0d1117); border: 1px solid #f85149; padding: 8px 16px; border-radius: 6px; font-size: 0.9rem;">
                <strong style="color: #f85149;">Guest Mode</strong> - <button id="exitGuestBtn" style="background: none; border: none; color: #58a6ff; text-decoration: underline; cursor: pointer; font-size: 0.9rem;">Sign up</button> to save progress
              </div>
            ` : `
              <div style="display: flex; align-items: center; gap: 10px;">
                <div style="width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #2ea043, #238636); display: flex; align-items: center; justify-content: center; color: white; font-weight: 600; font-size: 0.9rem;">${userInitial}</div>
                <span style="color: #e6edf3; font-weight: 500;">${userName}</span>
              </div>
            `}
            <button id="${isGuest ? 'exitGuestBtn' : 'signoutBtn'}" style="background: linear-gradient(135deg, #da3633, #f85149); color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 500; cursor: pointer; font-size: 0.9rem;">
              ${isGuest ? 'Exit Guest' : 'Sign Out'}
            </button>
          </div>
        </div>
      </header>

      <!-- Main content -->
      <main style="max-width: 1200px; margin: 0 auto; padding: 30px 20px;">
        <div id="pageContent">
          ${getPageContent('home')}
        </div>
      </main>

      <!-- Bottom Navigation for mobile -->
      <nav style="position: fixed; bottom: 0; left: 0; right: 0; background: linear-gradient(135deg, #161b22, #0d1117); border-top: 1px solid #30363d; padding: 10px 0; display: none;">
        <div style="display: flex; justify-content: space-around; max-width: 500px; margin: 0 auto;">
          <a href="#" class="mobile-nav-link" data-page="home" style="display: flex; flex-direction: column; align-items: center; text-decoration: none; color: #2ea043; font-size: 0.8rem;">
            <span style="font-size: 1.2rem; margin-bottom: 4px;">🏠</span>
            Home
          </a>
          <a href="#" class="mobile-nav-link" data-page="camera" style="display: flex; flex-direction: column; align-items: center; text-decoration: none; color: #8b949e; font-size: 0.8rem;">
            <span style="font-size: 1.2rem; margin-bottom: 4px;">📸</span>
            Camera
          </a>
          <a href="#" class="mobile-nav-link" data-page="routes" style="display: flex; flex-direction: column; align-items: center; text-decoration: none; color: #8b949e; font-size: 0.8rem;">
            <span style="font-size: 1.2rem; margin-bottom: 4px;">🧗</span>
            Routes
          </a>
          <a href="#" class="mobile-nav-link" data-page="library" style="display: flex; flex-direction: column; align-items: center; text-decoration: none; color: #8b949e; font-size: 0.8rem;">
            <span style="font-size: 1.2rem; margin-bottom: 4px;">📚</span>
            Library
          </a>
          <a href="#" class="mobile-nav-link" data-page="qa" style="display: flex; flex-direction: column; align-items: center; text-decoration: none; color: #8b949e; font-size: 0.8rem;">
            <span style="font-size: 1.2rem; margin-bottom: 4px;">❓</span>
            Q&A
          </a>
        </div>
      </nav>
    </div>

    <style>
      @media (max-width: 768px) {
        header nav { display: none !important; }
        nav[style*="position: fixed"] { display: block !important; }
        main { padding-bottom: 80px !important; }
      }
      
      .nav-link:hover, .mobile-nav-link:hover {
        color: #2ea043 !important;
      }
      
      .nav-link.active {
        color: #2ea043 !important;
        border-bottom: 2px solid #2ea043 !important;
      }
      
      .mobile-nav-link.active {
        color: #2ea043 !important;
      }
    </style>
  `;
}

function handleNavigation(link) {
  // Remove active class from all links
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  // Add active class to clicked link
  link.classList.add('active');
  
  const page = link.dataset.page;
  document.getElementById('pageContent').innerHTML = getPageContent(page);
}

function getPageContent(page) {
  switch (page) {
    case 'home':
      return `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; margin-bottom: 40px;">
          <!-- Quick Analysis Card -->
          <div style="background: linear-gradient(135deg, #161b22, #0d1117); padding: 32px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.4); border: 1px solid #30363d;">
            <div style="display: flex; align-items: center; margin-bottom: 16px;">
              <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #2ea043, #238636); border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-right: 16px;">
                <span style="color: white; font-size: 24px;">📸</span>
              </div>
              <h3 style="color: #58a6ff; margin: 0; font-size: 1.3rem; font-weight: 600;">AI Route Analysis</h3>
            </div>
            <p style="color: #8b949e; margin-bottom: 24px; line-height: 1.5;">Upload photos of climbing routes for instant AI-powered analysis, difficulty assessment, and hold identification.</p>
            <button class="btn btn-primary" style="width: 100%;">Start Analysis</button>
          </div>

          <!-- Location Discovery Card -->
          <div style="background: linear-gradient(135deg, #161b22, #0d1117); padding: 32px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.4); border: 1px solid #30363d;">
            <div style="display: flex; align-items: center; margin-bottom: 16px;">
              <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #58a6ff, #1f6feb); border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-right: 16px;">
                <span style="color: white; font-size: 24px;">📍</span>
              </div>
              <h3 style="color: #58a6ff; margin: 0; font-size: 1.3rem; font-weight: 600;">Find Climbing Spots</h3>
            </div>
            <p style="color: #8b949e; margin-bottom: 24px; line-height: 1.5;">Discover climbing gyms and outdoor crags near you with detailed route information and community ratings.</p>
            <button class="btn btn-success" style="width: 100%;">Explore Map</button>
          </div>

          <!-- Community Features Card -->
          <div style="background: linear-gradient(135deg, #161b22, #0d1117); padding: 32px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.4); border: 1px solid #30363d;">
            <div style="display: flex; align-items: center; margin-bottom: 16px;">
              <div style="width: 48px; height: 48px; background: linear-gradient(135deg, #f85149, #da3633); border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-right: 16px;">
                <span style="color: white; font-size: 24px;">⭐</span>
              </div>
              <h3 style="color: #58a6ff; margin: 0; font-size: 1.3rem; font-weight: 600;">Rate & Review</h3>
            </div>
            <p style="color: #8b949e; margin-bottom: 24px; line-height: 1.5;">Share your climbing experiences and read reviews from the community to find the best routes.</p>
            <button class="btn" style="width: 100%; background: linear-gradient(135deg, #f85149, #da3633); color: white;">View Community</button>
          </div>
        </div>

        <!-- Recent Activity Section -->
        <div style="background: linear-gradient(135deg, #161b22, #0d1117); padding: 32px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.4); border: 1px solid #30363d;">
          <h2 style="color: #58a6ff; margin: 0 0 24px 0; font-size: 1.5rem; font-weight: 600;">Recent Activity</h2>
          ${isGuest ? `
            <div style="text-align: center; padding: 60px 20px; background: linear-gradient(135deg, #0d1117, #161b22); border-radius: 12px; border: 2px dashed #30363d;">
              <div style="font-size: 48px; margin-bottom: 16px;">🧗‍♀️</div>
              <h3 style="color: #e6edf3; margin-bottom: 12px;">Start Your Climbing Journey</h3>
              <p style="color: #8b949e; margin-bottom: 24px;">Sign up to track your routes, save favorites, and join the climbing community.</p>
              <button id="exitGuestBtn" class="btn btn-primary">Create Account</button>
            </div>
          ` : `
            <div style="text-align: center; padding: 60px 20px; color: #8b949e;">
              <div style="font-size: 48px; margin-bottom: 16px;">📊</div>
              <h3 style="color: #e6edf3; margin-bottom: 12px;">Ready to Climb?</h3>
              <p style="margin-bottom: 24px;">Upload your first climbing route to start building your profile and tracking progress.</p>
              <button class="btn btn-primary">Upload Route</button>
            </div>
          `}
        </div>
      `;

    case 'camera':
      return `
        <div style="background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e1e5e9;">
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 2rem; font-weight: 700;">AI Route Analyzer</h1>
            <p style="color: #6c757d; font-size: 1.1rem; margin: 0;">Upload or capture climbing route photos for intelligent analysis</p>
          </div>

          <!-- Camera/Upload Area -->
          <div style="border: 3px dashed #dee2e6; border-radius: 16px; padding: 60px 20px; text-align: center; margin-bottom: 32px; background: linear-gradient(135deg, #f8f9fa, #e9ecef);">
            <div style="font-size: 64px; margin-bottom: 24px;">📸</div>
            <h3 style="color: #495057; margin-bottom: 16px; font-size: 1.3rem;">Capture or Upload Route</h3>
            <p style="color: #6c757d; margin-bottom: 32px; max-width: 400px; margin-left: auto; margin-right: auto;">
              Take a photo with your device camera or upload an existing image from your gallery for AI analysis.
            </p>
            <div style="display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;">
              <button class="btn btn-primary" style="padding: 16px 32px; font-size: 1.1rem;">
                📷 Take Photo
              </button>
              <button class="btn btn-secondary" style="padding: 16px 32px; font-size: 1.1rem;">
                📁 Upload from Gallery
              </button>
            </div>
          </div>

          <!-- Analysis Features -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px;">
            <div style="padding: 24px; background: #f8f9fa; border-radius: 12px; border-left: 4px solid #3498db;">
              <h4 style="color: #2c3e50; margin: 0 0 12px 0;">🎯 Hold Detection</h4>
              <p style="color: #6c757d; margin: 0; font-size: 0.95rem;">AI identifies climbing holds and maps the optimal sequence for your route.</p>
            </div>
            <div style="padding: 24px; background: #f8f9fa; border-radius: 12px; border-left: 4px solid #27ae60;">
              <h4 style="color: #2c3e50; margin: 0 0 12px 0;">📊 Difficulty Rating</h4>
              <p style="color: #6c757d; margin: 0; font-size: 0.95rem;">Get accurate grade estimates using advanced computer vision analysis.</p>
            </div>
            <div style="padding: 24px; background: #f8f9fa; border-radius: 12px; border-left: 4px solid #f39c12;">
              <h4 style="color: #2c3e50; margin: 0 0 12px 0;">💡 Technique Tips</h4>
              <p style="color: #6c757d; margin: 0; font-size: 0.95rem;">Receive personalized climbing technique recommendations and beta suggestions.</p>
            </div>
          </div>
        </div>
      `;

    case 'routes':
      return `
        <div>
          <!-- Header -->
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px;">
            <div>
              <h1 style="color: #2c3e50; margin: 0 0 8px 0; font-size: 2rem; font-weight: 700;">Climbing Routes</h1>
              <p style="color: #6c757d; margin: 0;">Discover and explore climbing routes from around the world</p>
            </div>
            <button class="btn btn-primary" style="padding: 12px 24px;">Add New Route</button>
          </div>

          <!-- Filters -->
          <div style="background: white; padding: 24px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); margin-bottom: 32px;">
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; align-items: end;">
              <div>
                <label style="display: block; color: #495057; font-weight: 500; margin-bottom: 8px;">Difficulty</label>
                <select style="width: 100%; padding: 10px; border: 2px solid #e1e5e9; border-radius: 8px; background: white;">
                  <option>All Grades</option>
                  <option>V0-V2 (Beginner)</option>
                  <option>V3-V5 (Intermediate)</option>
                  <option>V6-V8 (Advanced)</option>
                  <option>V9+ (Expert)</option>
                </select>
              </div>
              <div>
                <label style="display: block; color: #495057; font-weight: 500; margin-bottom: 8px;">Route Type</label>
                <select style="width: 100%; padding: 10px; border: 2px solid #e1e5e9; border-radius: 8px; background: white;">
                  <option>All Types</option>
                  <option>Bouldering</option>
                  <option>Sport Climbing</option>
                  <option>Traditional</option>
                  <option>Indoor</option>
                </select>
              </div>
              <div>
                <label style="display: block; color: #495057; font-weight: 500; margin-bottom: 8px;">Location</label>
                <input type="text" placeholder="Search locations..." style="width: 100%; padding: 10px; border: 2px solid #e1e5e9; border-radius: 8px;">
              </div>
              <button class="btn btn-primary">Search Routes</button>
            </div>
          </div>

          <!-- Route Grid -->
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 24px;">
            ${Array.from({length: 6}, (_, i) => `
              <div style="background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e1e5e9; transition: transform 0.2s ease;">
                <div style="height: 200px; background: linear-gradient(135deg, #667eea, #764ba2); position: relative; display: flex; align-items: center; justify-content: center;">
                  <span style="color: white; font-size: 48px;">🧗‍${i % 2 ? '♂️' : '♀️'}</span>
                  <div style="position: absolute; top: 12px; right: 12px; background: rgba(255,255,255,0.9); padding: 4px 8px; border-radius: 6px; font-size: 0.85rem; font-weight: 600; color: #2c3e50;">
                    V${3 + (i % 4)}
                  </div>
                </div>
                <div style="padding: 20px;">
                  <h3 style="color: #2c3e50; margin: 0 0 8px 0; font-size: 1.2rem;">Route ${i + 1}</h3>
                  <p style="color: #6c757d; margin: 0 0 12px 0; font-size: 0.9rem;">Sample climbing route description with technique notes and beta information.</p>
                  <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                      <span style="color: #f39c12;">⭐</span>
                      <span style="color: #495057; font-size: 0.9rem;">4.${2 + (i % 6)}/5</span>
                    </div>
                    <span style="color: #6c757d; font-size: 0.85rem;">📍 Location ${i + 1}</span>
                  </div>
                  <button class="btn btn-primary" style="width: 100%; font-size: 0.9rem;">View Details</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;

    case 'library':
      return `
        <div>
          <!-- Header -->
          <div style="text-align: center; margin-bottom: 48px;">
            <h1 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 2.5rem; font-weight: 700;">Climbing Knowledge Library</h1>
            <p style="color: #6c757d; font-size: 1.2rem; max-width: 600px; margin: 0 auto;">
              Master climbing techniques, understand grading systems, and learn essential terminology from our comprehensive guide.
            </p>
          </div>

          <!-- Categories -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; margin-bottom: 48px;">
            <div style="background: white; padding: 32px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e1e5e9; text-align: center;">
              <div style="width: 64px; height: 64px; background: linear-gradient(135deg, #3498db, #2980b9); border-radius: 16px; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px auto;">
                <span style="color: white; font-size: 28px;">🧗‍♂️</span>
              </div>
              <h3 style="color: #2c3e50; margin: 0 0 12px 0; font-size: 1.3rem;">Techniques</h3>
              <p style="color: #6c757d; margin: 0 0 20px 0;">Learn fundamental and advanced climbing movements, body positioning, and efficiency techniques.</p>
              <button class="btn btn-primary" style="width: 100%;">Explore Techniques</button>
            </div>

            <div style="background: white; padding: 32px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e1e5e9; text-align: center;">
              <div style="width: 64px; height: 64px; background: linear-gradient(135deg, #27ae60, #229954); border-radius: 16px; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px auto;">
                <span style="color: white; font-size: 28px;">📊</span>
              </div>
              <h3 style="color: #2c3e50; margin: 0 0 12px 0; font-size: 1.3rem;">Grading Systems</h3>
              <p style="color: #6c757d; margin: 0 0 20px 0;">Understand V-scale, YDS, French, and other international climbing grade systems.</p>
              <button class="btn btn-success" style="width: 100%;">Learn Grades</button>
            </div>

            <div style="background: white; padding: 32px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e1e5e9; text-align: center;">
              <div style="width: 64px; height: 64px; background: linear-gradient(135deg, #f39c12, #e67e22); border-radius: 16px; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px auto;">
                <span style="color: white; font-size: 28px;">📚</span>
              </div>
              <h3 style="color: #2c3e50; margin: 0 0 12px 0; font-size: 1.3rem;">Terminology</h3>
              <p style="color: #6c757d; margin: 0 0 20px 0;">Master climbing vocabulary, from basic terms to advanced technical language.</p>
              <button class="btn" style="width: 100%; background: linear-gradient(135deg, #f39c12, #e67e22); color: white;">Browse Terms</button>
            </div>
          </div>

          <!-- Featured Content -->
          <div style="background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e1e5e9;">
            <h2 style="color: #2c3e50; margin: 0 0 24px 0; font-size: 1.8rem; font-weight: 600;">Featured Learning Paths</h2>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px;">
              <div style="padding: 24px; background: #f8f9fa; border-radius: 12px; border-left: 4px solid #3498db;">
                <h4 style="color: #2c3e50; margin: 0 0 8px 0;">Beginner's Guide</h4>
                <p style="color: #6c757d; margin: 0 0 12px 0; font-size: 0.9rem;">Start your climbing journey with essential techniques and safety knowledge.</p>
                <a href="#" style="color: #3498db; text-decoration: none; font-weight: 500;">Start Learning →</a>
              </div>
              <div style="padding: 24px; background: #f8f9fa; border-radius: 12px; border-left: 4px solid #27ae60;">
                <h4 style="color: #2c3e50; margin: 0 0 8px 0;">Advanced Beta Reading</h4>
                <p style="color: #6c757d; margin: 0 0 12px 0; font-size: 0.9rem;">Master the art of reading routes and understanding movement sequences.</p>
                <a href="#" style="color: #27ae60; text-decoration: none; font-weight: 500;">Continue →</a>
              </div>
              <div style="padding: 24px; background: #f8f9fa; border-radius: 12px; border-left: 4px solid #f39c12;">
                <h4 style="color: #2c3e50; margin: 0 0 8px 0;">Training Methods</h4>
                <p style="color: #6c757d; margin: 0 0 12px 0; font-size: 0.9rem;">Develop strength, endurance, and technique through structured training.</p>
                <a href="#" style="color: #f39c12; text-decoration: none; font-weight: 500;">Explore →</a>
              </div>
            </div>
          </div>
        </div>
      `;

    case 'qa':
      return `
        <div>
          <!-- Header -->
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="color: #2c3e50; margin: 0 0 16px 0; font-size: 2.5rem; font-weight: 700;">Climbing Q&A Assistant</h1>
            <p style="color: #6c757d; font-size: 1.1rem;">Ask our AI assistant any climbing-related questions and get expert guidance</p>
          </div>

          <!-- Question Input -->
          <div style="background: white; padding: 32px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e1e5e9; margin-bottom: 32px;">
            <div style="display: flex; gap: 16px; align-items: end;">
              <div style="flex: 1;">
                <label style="display: block; color: #495057; font-weight: 500; margin-bottom: 8px;">Ask a Question</label>
                <textarea 
                  placeholder="e.g., How do I improve my footwork on overhangs? What's the difference between V4 and V5 routes?"
                  style="width: 100%; padding: 16px; border: 2px solid #e1e5e9; border-radius: 12px; font-size: 1rem; min-height: 80px; resize: vertical; font-family: inherit;"
                ></textarea>
              </div>
              <button class="btn btn-primary" style="padding: 16px 32px; font-size: 1rem; white-space: nowrap;">
                Ask AI
              </button>
            </div>
          </div>

          <!-- Popular Questions -->
          <div style="background: white; padding: 32px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e1e5e9; margin-bottom: 32px;">
            <h2 style="color: #2c3e50; margin: 0 0 24px 0; font-size: 1.5rem; font-weight: 600;">Popular Questions</h2>
            <div style="display: grid; gap: 16px;">
              ${[
                { q: "How do I progress from V3 to V4 bouldering?", category: "Training" },
                { q: "What's the best way to read a climbing route?", category: "Technique" },
                { q: "How should I warm up before climbing?", category: "Safety" },
                { q: "What gear do I need for outdoor climbing?", category: "Equipment" },
                { q: "How do I improve my grip strength?", category: "Training" },
                { q: "What's the difference between static and dynamic moves?", category: "Technique" }
              ].map((item, i) => `
                <div style="padding: 20px; border: 1px solid #e1e5e9; border-radius: 12px; cursor: pointer; transition: all 0.2s ease;" onmouseover="this.style.borderColor='#3498db'; this.style.backgroundColor='#f8f9fa'" onmouseout="this.style.borderColor='#e1e5e9'; this.style.backgroundColor='white'">
                  <div style="display: flex; justify-content: between; align-items: start; gap: 12px;">
                    <div style="flex: 1;">
                      <h4 style="color: #2c3e50; margin: 0 0 8px 0; font-size: 1.1rem;">${item.q}</h4>
                      <span style="background: #e9ecef; color: #495057; padding: 4px 8px; border-radius: 6px; font-size: 0.8rem; font-weight: 500;">${item.category}</span>
                    </div>
                    <span style="color: #3498db; font-size: 1.2rem;">→</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Chat History -->
          <div style="background: white; padding: 32px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); border: 1px solid #e1e5e9;">
            <h2 style="color: #2c3e50; margin: 0 0 24px 0; font-size: 1.5rem; font-weight: 600;">Recent Conversations</h2>
            ${isGuest ? `
              <div style="text-align: center; padding: 40px 20px; background: #f8f9fa; border-radius: 12px; border: 2px dashed #dee2e6;">
                <div style="font-size: 48px; margin-bottom: 16px;">💬</div>
                <h3 style="color: #495057; margin-bottom: 12px;">Save Your Conversations</h3>
                <p style="color: #6c757d; margin-bottom: 20px;">Sign up to keep track of your Q&A history and get personalized recommendations.</p>
                <button id="exitGuestBtn" class="btn btn-primary">Create Account</button>
              </div>
            ` : `
              <div style="text-align: center; padding: 40px 20px; color: #6c757d;">
                <div style="font-size: 48px; margin-bottom: 16px;">🤖</div>
                <h3 style="color: #495057; margin-bottom: 12px;">Start a Conversation</h3>
                <p style="margin-bottom: 20px;">Ask your first question to begin building your climbing knowledge base.</p>
              </div>
            `}
          </div>
        </div>
      `;

    default:
      return '<div style="text-align: center; padding: 60px; color: #6c757d;"><h2>Page not found</h2></div>';
  }
}

function setLoading(button, loading) {
  const text = button.querySelector('.btn-text');
  const spinner = button.querySelector('.spinner');
  
  if (loading) {
    button.classList.add('loading');
    if (text) text.style.display = 'none';
    if (spinner) spinner.style.display = 'inline-block';
  } else {
    button.classList.remove('loading');
    if (text) text.style.display = 'inline';
    if (spinner) spinner.style.display = 'none';
  }
}

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  
  document.body.appendChild(toast);
  
  setTimeout(() => toast.classList.add('show'), 100);
  
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, 10000);
}

function getAuthErrorMessage(errorCode) {
  switch (errorCode) {
    case 'auth/user-not-found':
      return 'No account found with this email address';
    case 'auth/wrong-password':
      return 'Incorrect password';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters';
    case 'auth/invalid-email':
      return 'Please enter a valid email address';
    case 'auth/popup-closed-by-user':
      return 'Sign in was cancelled';
    default:
      return 'An error occurred. Please try again.';
  }
}