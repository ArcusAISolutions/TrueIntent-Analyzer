# How to Get Your Gemini API Key

To use the TrueIntent Analyzer, you need a free API key from Google.

## Step 1: Go to Google AI Studio
Visit the following URL:
**[https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)**

## Step 2: Sign In
Sign in with your Google Account.

## Step 3: Create Key
1. Click on the large blue button that says **"Create API key"**.
2. You will see two options:
   - **Create API key in new project** (Recommended if this is your first time)
   - **Create API key in existing project** (If you already use Google Cloud)
3. Select **"Create API key in new project"**.

## Step 4: Copy the Key
1. After a moment, a popup will appear with your new key.
2. It will look like a long string of random characters, starting with `AIza...`
3. Click the **Copy** button.

---

## Step 5: Configure Your App

### A. For Local Development (Running on your computer)
1. In this project folder, create a new file named `.env` (if it doesn't exist).
2. Paste your key like this:
   ```
   VITE_GEMINI_API_KEY=AIzaSy... (paste your actual key here)
   ```
   *(Note: Do not put quotes around the key)*

### B. For Vercel Deployment (The live website)
1. Go to your [Vercel Dashboard](https://vercel.com/dashboard).
2. Click on the **TrueIntent Analyzer** project.
3. Click **Settings** (top tab).
4. Click **Environment Variables** (left sidebar).
5. Add a new variable:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** *(Paste your key here)*
6. Click **Save**.
7. **IMPORTANT:** You must redeploy for the key to take effect. Go to the **Deployments** tab, click the three dots on the latest deployment, and select **Redeploy**.
