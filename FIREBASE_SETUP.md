# Firebase Google Authentication Setup

This guide will help you set up Google authentication using Firebase for your Climb Vision app.

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter your project name (e.g., "climb-vision")
4. Choose whether to enable Google Analytics (optional)
5. Click "Create project"

## Step 2: Enable Authentication

1. In your Firebase project dashboard, click on "Authentication" in the left sidebar
2. Click on "Get started" if this is your first time
3. Go to the "Sign-in method" tab
4. Find "Google" in the list of providers
5. Click on Google and toggle the "Enable" switch
6. Enter your project support email
7. Click "Save"

## Step 3: Get Firebase Configuration

1. Go to Project Settings (gear icon next to "Project Overview")
2. Scroll down to "Your apps" section
3. Click on the web icon (`</>`) to add a web app
4. Register your app with a nickname (e.g., "climb-vision-web")
5. Copy the Firebase configuration object

## Step 4: Configure Replit Secrets

1. Open your Replit project and click the **Secrets (🔒)** icon in the left sidebar
2. Click **Add new secret**, then enter each key/value **without quotes**:
   - Key: `VITE_FIREBASE_API_KEY`  
     Value: `AIzaSyC...` (your apiKey from Firebase)
   - Key: `VITE_FIREBASE_AUTH_DOMAIN`  
     Value: `your-project-id.firebaseapp.com`
   - Key: `VITE_FIREBASE_PROJECT_ID`  
     Value: `your-project-id`
   - Key: `VITE_FIREBASE_STORAGE_BUCKET`  
     Value: `your-project-id.appspot.com`
   - Key: `VITE_FIREBASE_MESSAGING_SENDER_ID`  
     Value: `123456789`
   - Key: `VITE_FIREBASE_APP_ID`  
     Value: `1:123456789:web:abc123`
3. After entering each one, click **Save**
4. **Stop** and then **Start** your Replit project to make the new keys available

## Step 5: Configure Authorized Domains

1. In Firebase Console, go to Authentication > Settings > Authorized domains
2. Add your domains:
   - `localhost` (for development)
   - Your Replit domain (e.g., `your-repl-name.replit.dev`)
   - Your production domain (if you have one)

## Step 6: Test Google Login

1. Restart your application
2. Go to the landing page
3. Click the "Login" button
4. In the login modal, you should see a "Continue with Google" button
5. Click it to test the Google authentication flow

## Troubleshooting

### Common Issues:

1. **"This app isn't verified" warning**: This is normal for development. Click "Advanced" > "Go to [your-app] (unsafe)" to continue.

2. **"redirect_uri_mismatch" error**: Make sure your current domain is added to the authorized domains in Firebase.

3. **Configuration not found**: Double-check that all environment variables are properly set and the app has been restarted.

4. **Google popup blocked**: Make sure your browser allows popups for your application domain.

### Environment Variables Checklist:

Make sure all these variables are set in your `.env` file:
- ✅ `VITE_FIREBASE_API_KEY`
- ✅ `VITE_FIREBASE_AUTH_DOMAIN`
- ✅ `VITE_FIREBASE_PROJECT_ID`
- ✅ `VITE_FIREBASE_STORAGE_BUCKET`
- ✅ `VITE_FIREBASE_MESSAGING_SENDER_ID`
- ✅ `VITE_FIREBASE_APP_ID`

## Security Notes

- Never commit your `.env` file to version control
- The Firebase API key is safe to expose in frontend code (it's designed for public use)
- Firebase security is handled by authentication rules and authorized domains
- Your JWT secret should be different and secure for production

## Need Help?

If you encounter any issues:
1. Check the browser console for error messages
2. Verify all environment variables are set correctly
3. Ensure your domain is authorized in Firebase
4. Check that the Google sign-in provider is enabled in Firebase Authentication