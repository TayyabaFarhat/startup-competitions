# Startup Competitions Dashboard

A beautiful, modern web dashboard for discovering startup competitions from Pakistan and around the world. The dashboard displays curated competition data with filtering, sorting, and search capabilities.

![Dashboard Preview](https://via.placeholder.com/800x400?text=Startup+Competitions+Dashboard)

## Features

- **Competition Listings**: Browse startup competitions from Pakistan (National) and worldwide (International)
- **Smart Filtering**: Filter by category (Tech, Social Impact, Fintech, Health, Education, Climate, AI/ML, General)
- **Status Tracking**: View Open, Closing Soon, or Closed competitions
- **Search**: Quick search across competition names, organizers, and eligibility criteria
- **Sorting Options**: Sort by deadline, prize money, name, or newest
- **Dark/Light Theme**: Toggle between dark and light modes with persistence
- **Auto-updated Stats**: Dashboard shows real-time statistics (Open Now, Closing Soon, Added This Week, Total)
- **Responsive Design**: Works beautifully on desktop, tablet, and mobile devices
- **Keyboard Shortcut**: Press `⌘K` (Mac) or `Ctrl+K` (Windows) to focus search

## File Structure

```
├── index.html      # Main HTML structure
├── script.js       # JavaScript logic for data handling and UI
├── style.css       # Styling with CSS variables for theming
└── README.md       # This file
```

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local web server (recommended for fetching JSON data)

### Running Locally

1. **Using a local server** (recommended):

   ```bash
   # If you have Python installed
   python -m http.server 8000
   
   # If you have Node.js installed
   npx serve
   ```

2. Open `http://localhost:8000` in your browser

### Important: Data File Required

This dashboard requires a `competitions.json` file in the same directory. This file contains all the competition data.

**Expected JSON structure:**

```json
{
  "last_updated": "2026-02-26",
  "competitions": [
    {
      "name": "Competition Name",
      "organizer": "Organizer Name",
      "country": "Pakistan",
      "type": "National",
      "category": "Tech",
      "deadline": "2026-12-31",
      "prize_money": "$10,000",
      "status": "Open",
      "eligibility": "Open to all startups",
      "application_link": "https://example.com/apply",
      "last_updated": "2026-02-20"
    }
  ]
}
```

---

## Issues Found

### ⚠️ Missing competitions.json File

**Severity: Critical**

The dashboard attempts to load competition data from `competitions.json` (see [`script.js:35](script.js:35)), but this file is currently missing from the project. Without this file:

- The dashboard will show a loading skeleton that never completes
- An empty state error message will appear: "Could not load data. Make sure competitions.json is in the same directory."

**Solution**: Create a `competitions.json` file with your competition data following the structure shown above.

### Minor Issues

1. **Footer "View Source" Link**: The footer contains a link to `https://github.com` which should be updated to point to your actual GitHub repository.

---

## Deploying to GitHub Pages (Free)

Follow these steps to deploy your dashboard for free using GitHub Pages:

### Step 1: Create a GitHub Account

If you don't already have one, sign up at [github.com](https://github.com)

### Step 2: Create a New Repository

1. Log in to GitHub
2. Click the **+** icon in the top right → **New repository**
3. Repository name: `startup-competitions-dashboard` (or any name you prefer)
4. Choose **Public**
5. Click **Create repository**

### Step 3: Upload Your Files

1. In your new repository, click **uploading an existing file**
2. Drag and drop all your project files:
   - `index.html`
   - `script.js`
   - `style.css`
   - `competitions.json` (create this file!)
3. Click **Commit changes**

### Step 4: Enable GitHub Pages

1. Go to your repository **Settings**
2. In the left sidebar, click **Pages**
3. Under **Build and deployment** → **Branch**:
   - Select `main` (or `master`) from the dropdown
   - Keep folder as `/(root)`
4. Click **Save**
5. Wait 1-2 minutes for deployment

### Step 5: Access Your Live Site

Your site will be available at:
```
https://your-username.github.io/startup-competitions-dashboard/
```

### Important Notes

- **Custom Domain**: You can also use a custom domain by configuring it in the GitHub Pages settings
- **HTTPS**: GitHub Pages automatically provides HTTPS for your site
- **Updates**: Simply push changes to your repository and they'll be deployed automatically

---

## Customization

### Adding More Categories

Edit [`index.html:97-106`](index.html:97) to add more category options:

```html
<option value="NewCategory">New Category</option>
```

### Updating the Footer Link

Edit [`index.html:188`](index.html:188) to link to your actual repository:

```html
<a href="https://github.com/YOUR_USERNAME/YOUR_REPO" target="_blank">View Source</a>
```

### Theme Colors

Modify CSS variables in [`style.css:11-52`](style.css:11) to customize the color scheme:

```css
:root {
  --blue: #2563eb;      /* Primary brand color */
  --green: #059669;     /* Open status color */
  --orange: #d97706;    /* Closing soon color */
  --red: #dc2626;      /* Closed status color */
}
```

---

## Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS variables
- **Vanilla JavaScript** - No framework dependencies
- **Google Fonts** - Plus Jakarta Sans & JetBrains Mono

---

## License

MIT License - Feel free to use this project for any purpose.

---

## Acknowledgments

- Design inspired by Linear and modern SaaS dashboards
- Competition data sourced from public listings (Y Combinator, UN, Techstars, Devpost, etc.)
