# Deployment Guide for TrueIntent Analyzer

## 1. Install Missing Dependencies
Before building, you must install the animation and chart libraries used in the new features.

Run this command in your terminal:
```bash
npm install framer-motion recharts
npm install -D @types/react @types/react-dom
```

## 2. Local Build Verification
Verify that the project builds correctly on your machine.

```bash
npm run build
```
*If this succeeds, you will see a `dist` folder created.*

## 3. Deploy to Vercel (Recommended)
Vercel is the easiest way to host Vite/React apps.

1.  **Run Vercel CLI:**
    ```bash
    npx vercel
    ```
2.  **Follow the prompts:**
    *   **Set up and deploy?** [Y]
    *   **Which scope?** [Select your account]
    *   **Link to existing project?** [N]
    *   **Project Name:** `trueintent-analyzer`
    *   **Directory:** `.` (Current directory)
    *   **Settings:** Auto-detect is usually correct (Vite).
        *   *If asked for Build Command:* `vite build`
        *   *If asked for Output Directory:* `dist`

3.  **Production Deployment:**
    Once verified, deploy to production:
    ```bash
    npx vercel --prod
    ```

4. Environment Variables
**CRITICAL:** You must set your Gemini API key in the deployment platform.

*   **Vercel Dashboard:** Go to Settings > Environment Variables.
*   **Key:** `GEMINI_API_KEY`
    *   *Note:* The `vite.config.ts` is configured to map this variable to `process.env.API_KEY`, so you do **not** need the `VITE_` prefix here.
    *   **Value:** Paste your Google AI Studio API key.

5. Alternative: Netlify
1.  Run `npm run build`.
2.  Drag and drop the `dist` folder into the Netlify Drop dashboard.
3.  Set `GEMINI_API_KEY` in Site Settings > Environment Variables.

## 6. Troubleshooting
### "Lock Compromised" or ECOMPROMISED Error
If you see an error like `npm error code ECOMPROMISED` when deploying, it means your `package-lock.json` is corrupted.

**Run this "Nuclear Fix" in your terminal:**
```bash
# Windows PowerShell
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm install
npm run build
npm run build
npx vercel --prod
```

### Plan B: Install Vercel Locally (Recommended if above fails)
If `npx` continues to fail with `ECOMPROMISED`, it means the global cache is stuck. Install Vercel directly into your project:

1.  **Install Vercel as a Dev Dependency:**
    ```bash
    npm install -D vercel
    ```
2.  **Run Vercel from local modules:**
    ```bash
    npx vercel --prod
    ```
    *(Note: if `npx` still acts up, try `.\node_modules\.bin\vercel --prod`)*
