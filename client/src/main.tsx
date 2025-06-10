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
    <div class="dashboard">
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="sidebar-title">Route Analyzer</div>
          <div class="sidebar-subtitle">AI-Powered Climbing</div>
        </div>
        
        <nav>
          <ul class="nav-menu">
            <li class="nav-item">
              <a href="#" class="nav-link active" data-page="home">
                <span class="nav-icon">🏠</span>
                <span>Home</span>
              </a>
            </li>
            <li class="nav-item">
              <a href="#" class="nav-link" data-page="camera">
                <span class="nav-icon">📸</span>
                <span>Camera</span>
              </a>
            </li>
            <li class="nav-item">
              <a href="#" class="nav-link" data-page="routes">
                <span class="nav-icon">🧗</span>
                <span>Routes</span>
              </a>
            </li>
            <li class="nav-item">
              <a href="#" class="nav-link" data-page="library">
                <span class="nav-icon">📚</span>
                <span>Library</span>
              </a>
            </li>
            <li class="nav-item">
              <a href="#" class="nav-link" data-page="profile">
                <span class="nav-icon">👤</span>
                <span>Profile</span>
              </a>
            </li>
          </ul>
        </nav>
        
        <div class="sidebar-footer">
          ${isGuest ? 
            '<button id="exitGuestBtn" class="btn btn-secondary" style="width: 100%;">Exit Guest Mode</button>' :
            '<button id="signoutBtn" class="btn btn-secondary" style="width: 100%;">Sign Out</button>'
          }
        </div>
      </aside>
      
      <main class="main-content">
        ${isGuest ? `
          <div class="guest-header">
            <strong>Guest Mode:</strong> You're browsing as a guest. 
            <button id="exitGuestBtn" style="background: none; border: none; color: #007bff; text-decoration: underline; cursor: pointer;">Sign up</button> 
            to save your progress and access all features.
          </div>
        ` : ''}
        
        <div class="dashboard-header">
          <h1 class="welcome-message">Welcome, ${userName}!</h1>
          <div class="user-info">
            <div class="user-avatar">${userInitial}</div>
          </div>
        </div>
        
        <div id="pageContent">
          ${getPageContent('home')}
        </div>
      </main>
    </div>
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
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
          <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.05);">
            <h3 style="color: #2c3e50; margin-bottom: 15px;">Quick Analysis</h3>
            <p style="color: #7f8c8d; margin-bottom: 20px;">Upload a climbing route photo for instant AI analysis</p>
            <button class="btn btn-primary">Upload Photo</button>
          </div>
          
          <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.05);">
            <h3 style="color: #2c3e50; margin-bottom: 15px;">Recent Routes</h3>
            <p style="color: #7f8c8d; margin-bottom: 20px;">View your recently analyzed climbing routes</p>
            <button class="btn btn-secondary">Browse Routes</button>
          </div>
          
          <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.05);">
            <h3 style="color: #2c3e50; margin-bottom: 15px;">Find Locations</h3>
            <p style="color: #7f8c8d; margin-bottom: 20px;">Discover climbing spots near you</p>
            <button class="btn btn-success">Explore Map</button>
          </div>
        </div>
      `;
    case 'camera':
      return `
        <div style="background: white; padding: 40px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); text-align: center;">
          <h2 style="color: #2c3e50; margin-bottom: 20px;">Route Analysis Camera</h2>
          <p style="color: #7f8c8d; margin-bottom: 30px;">Take or upload a photo of a climbing route for AI analysis</p>
          <div style="border: 2px dashed #ddd; padding: 60px; border-radius: 12px; margin-bottom: 20px;">
            <p style="color: #999; font-size: 1.2rem;">Camera functionality will be implemented here</p>
          </div>
          <div style="display: flex; gap: 15px; justify-content: center;">
            <button class="btn btn-primary">Take Photo</button>
            <button class="btn btn-secondary">Upload from Gallery</button>
          </div>
        </div>
      `;
    case 'routes':
      return `
        <div style="background: white; padding: 40px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.05);">
          <h2 style="color: #2c3e50; margin-bottom: 20px;">Climbing Routes</h2>
          <p style="color: #7f8c8d; margin-bottom: 30px;">Browse and manage your analyzed climbing routes</p>
          <div style="text-align: center; padding: 60px; color: #999;">
            <p style="font-size: 1.2rem;">Route library will be displayed here</p>
            <p>Upload your first route to get started!</p>
          </div>
        </div>
      `;
    case 'library':
      return `
        <div style="background: white; padding: 40px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.05);">
          <h2 style="color: #2c3e50; margin-bottom: 20px;">Climbing Knowledge Library</h2>
          <p style="color: #7f8c8d; margin-bottom: 30px;">Learn about climbing techniques, grades, and terminology</p>
          <div style="text-align: center; padding: 60px; color: #999;">
            <p style="font-size: 1.2rem;">Educational content will be available here</p>
            <p>Coming soon: technique guides, grade explanations, and more!</p>
          </div>
        </div>
      `;
    case 'profile':
      return `
        <div style="background: white; padding: 40px; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.05);">
          <h2 style="color: #2c3e50; margin-bottom: 20px;">Profile & Statistics</h2>
          <p style="color: #7f8c8d; margin-bottom: 30px;">Track your climbing progress and achievements</p>
          ${isGuest ? `
            <div style="text-align: center; padding: 60px; background: #f8f9fa; border-radius: 8px;">
              <p style="font-size: 1.2rem; color: #6c757d; margin-bottom: 20px;">Create an account to track your progress!</p>
              <button id="exitGuestBtn" class="btn btn-primary">Sign Up Now</button>
            </div>
          ` : `
            <div style="text-align: center; padding: 60px; color: #999;">
              <p style="font-size: 1.2rem;">Your climbing statistics will appear here</p>
              <p>Start analyzing routes to build your profile!</p>
            </div>
          `}
        </div>
      `;
    default:
      return '<p>Page not found</p>';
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