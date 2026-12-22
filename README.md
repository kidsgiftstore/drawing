# AI Drawing Studio

A free, static HTML/CSS/JavaScript drawing practice website.

## Run locally
Open `index.html` in a modern browser. No build tools or API keys are required.

## Publish on GitHub Pages
1. Create a new GitHub repository (for example `ai-drawing-studio`).
2. Upload `index.html`, `style.css`, and `script.js` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site.

## Current features
- Realistic ruled notebook UI
- Auto pencil-stroke animation for three sample drawings
- Manual drawing with mouse or touch
- Speed control, pause, restart, undo, clear, and PNG download
- Responsive layout for mobile and desktop

## Important
This first version uses a small built-in SVG practice library. It is not an AI image generator yet. New drawings can be added by defining more SVG paths in the `drawings` object in `script.js`. A genuine prompt-to-drawing AI generator would require an AI model/API or a self-hosted model.
