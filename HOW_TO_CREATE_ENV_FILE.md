# How to Create a .env File on Windows

The `.env` file is a special configuration file that stores secrets like your API key. It is often hidden by default.

Here are two easy ways to create it.

## Option 1: Using VS Code (Easiest)
1.  Look at the file explorer sidebar on the left of your VS Code window.
2.  Right-click on the empty space in the sidebar (or explicitly on the folder name `Trueintent-Analyzer`).
3.  Select **"New File"**.
4.  Type exactly: `.env`
5.  Press **Enter**.
6.  Paste your key into the file like this:
    ```
    VITE_GEMINI_API_KEY=AIzaSy...YourKeyHere...
    ```
7.  Save the file (Ctrl+S).

## Option 2: Using the Terminal
Since you are already in the project, you can use a simple command to create it.

1.  Run the following command in your terminal (PowerShell):
    ```powershell
    Example: echo "VITE_GEMINI_API_KEY=AIzbSy..." > .env
    ```
    *(Replace the `AIzbSy...` part with your actual key before hitting Enter)*

## Option 3: Using Windows File Explorer
1.  Open the folder in File Explorer.
2.  Right-click > New > Text Document.
3.  Name it `.env.` (Notice the dot at the end! Windows requires this to remove the `.txt` extension).
    *   Type: `.env.`
    *   Press Enter. Windows will rename it to just `.env`.
4.  Open it with Notepad.
5.  Paste your key: `VITE_GEMINI_API_KEY=your_key_here`
6.  Save and close.

---
**Tip:** The file icon usually looks like a gear or simply has no standard icon. It is meant to be a system file.
