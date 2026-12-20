# 🌍 Country Explorer

A responsive country exploration website that allows users to discover countries and explore useful information about them.

## ✨ Features

- Browse countries from around the world.
- Search for countries by name.
- Filter countries by region.
- View detailed country information.
- Display country flags.
- Dark mode support.
- Infinite scrolling for country cards.
- Animated cards using AOS.
- Responsive design.
- Optimized API requests and lazy-loaded images.

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript (Vanilla JS)
- REST Countries API v5
- Vercel Serverless Functions
- Git and GitHub

## 🔌 API Integration

This project uses the REST Countries API v5 to retrieve country information.

During development, the API was updated, which required changes to the original API integration.

To adapt to the updated API:
- The API request structure was updated.
- A server-side proxy was implemented using Vercel Serverless Functions.
- API authentication was moved to the backend.
- The API key is stored in environment variables instead of being exposed in frontend JavaScript.
- Data fetching was optimized through pagination and parallel requests.

## ⚡ Performance Improvements

- Lazy loading for country flag images.
- Asynchronous image decoding.
- Optimized API pagination.
- Background loading of additional countries.
- Reduced unnecessary frontend requests.

## 📁 Project Structure

```text
countries-Api/
├── api/
│   └── countries/
│       ├── index.js
│       └── [field]/
│           └── [value]/
│               └── index.js
├── assets/
│   ├── css/
│   ├── api-config.js
│   ├── script.js
│   └── countries.js
├── index.html
├── countries.html
├── vercel.json
└── README.md
```

## 🚀 Local Setup

1. Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

2. Open the project directory:

```bash
cd countries-Api
```

3. Install and use the Vercel CLI.

4. Configure your API key as an environment variable:

```env
REST_COUNTRIES_API_KEY=your_api_key
```

5. Start the local development server:

```bash
vercel dev
```

## ☁️ Deployment

The project is designed to be deployed using Vercel.

Configure `REST_COUNTRIES_API_KEY` in the Vercel project's environment variables before deployment.

```bash
vercel --prod
```

## 🤖 Development Note

This project was developed through hands-on experimentation and AI-assisted vibe coding.

During development, the REST Countries API was updated, requiring changes to the original integration. AI assistance was used to understand the API changes, troubleshoot errors, update the backend proxy, and improve performance.

The project was tested and refined through practical development and debugging.

---

**Built with curiosity, experimentation, and continuous learning.**