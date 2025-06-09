// Minimal React setup to bypass Vite plugin issues
document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('root');
  if (!container) return;

  // Create landing page HTML directly
  container.innerHTML = `
    <div style="padding: 40px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; text-align: center;">
      <h1 style="color: #2c3e50; margin-bottom: 20px; font-size: 2.5rem;">Rock Climbing Route Analyzer</h1>
      <p style="color: #7f8c8d; font-size: 1.2rem; margin-bottom: 40px; line-height: 1.6;">
        AI-powered climbing route analysis application. Upload photos of climbing routes to get detailed analysis, difficulty ratings, and technique recommendations.
      </p>
      
      <div style="display: flex; gap: 15px; justify-content: center; flex-wrap: wrap;">
        <button id="loginBtn" style="
          padding: 15px 30px;
          background: linear-gradient(135deg, #3498db, #2980b9);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s;
          box-shadow: 0 4px 15px rgba(52, 152, 219, 0.3);
        ">Login</button>
        
        <button id="signupBtn" style="
          padding: 15px 30px;
          background: linear-gradient(135deg, #27ae60, #229954);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s;
          box-shadow: 0 4px 15px rgba(39, 174, 96, 0.3);
        ">Sign Up</button>
        
        <button id="guestBtn" style="
          padding: 15px 30px;
          background: linear-gradient(135deg, #95a5a6, #7f8c8d);
          color: white;
          border: none;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s;
          box-shadow: 0 4px 15px rgba(149, 165, 166, 0.3);
        ">View as Guest</button>
      </div>
      
      <div style="margin-top: 60px; padding: 30px; background: linear-gradient(135deg, #f8f9fa, #e9ecef); border-radius: 12px; border-left: 5px solid #3498db;">
        <h3 style="color: #2c3e50; margin-bottom: 15px;">Features</h3>
        <ul style="text-align: left; color: #555; line-height: 1.8; list-style: none; padding: 0;">
          <li>📸 AI route analysis from photos</li>
          <li>🧗 Difficulty grade estimation</li>
          <li>🎯 Hold identification and sequence mapping</li>
          <li>📍 Climbing location discovery</li>
          <li>⭐ Community ratings and reviews</li>
          <li>📊 Personal climbing statistics</li>
        </ul>
      </div>
    </div>
  `;

  // Add button hover effects
  const buttons = container.querySelectorAll('button');
  buttons.forEach(btn => {
    btn.addEventListener('mouseenter', () => {
      btn.style.transform = 'translateY(-2px)';
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translateY(0)';
    });
  });

  // Add button click handlers
  document.getElementById('loginBtn')?.addEventListener('click', () => {
    showMessage('Login functionality will be implemented next', 'info');
  });

  document.getElementById('signupBtn')?.addEventListener('click', () => {
    showMessage('Sign up functionality will be implemented next', 'info');
  });

  document.getElementById('guestBtn')?.addEventListener('click', () => {
    showMessage('Guest access functionality will be implemented next', 'info');
  });
});

function showMessage(text: string, type: 'success' | 'error' | 'info' = 'info') {
  const colors = {
    success: '#27ae60',
    error: '#e74c3c',
    info: '#3498db'
  };

  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${colors[type]};
    color: white;
    padding: 15px 25px;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
    z-index: 1000;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-weight: 500;
    max-width: 350px;
    transition: all 0.3s ease;
    transform: translateX(100%);
  `;
  toast.textContent = text;
  
  document.body.appendChild(toast);
  
  // Animate in
  setTimeout(() => {
    toast.style.transform = 'translateX(0)';
  }, 100);
  
  // Auto dismiss after 10 seconds
  setTimeout(() => {
    toast.style.transform = 'translateX(100%)';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300);
  }, 10000);
}