# Auction Engine Front

A modern and dynamic frontend for a real-time auction system, built with **React** and **Vite**.

## Key Features

- ⏱️ **Dynamic Timers**: Precision countdowns for every auction item.
- 📡 **Live Updates**: Real-time bid updates and status changes without page refreshes (WebSockets).
- ✨ **Premium UX**: Modern design with smooth animations and a professional two-column detail layout.
- 🔔 **Snackbar Notifications**: Instant visual feedback for successes and errors (e.g., "Bid too low").
- 🖼️ **CDN Integration**: Support and rendering for high-quality product images.

## Tech Stack

- **Core**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Vanilla CSS (Custom UI kit)
- **Real-time**: Socket.io-client
- **Navigation**: React Router 6

## Local Setup

### 1. Prerequisites

- **Node.js** installed
- Running backend [Auction Engine API](../auction-engine-api)

### 2. Installation

```bash
yarn install
```

### 3. Environment Configuration

Create a `.env` file in the root directory and set the backend API URL:

```env
VITE_API_URL=http://localhost:8555
```

You can use `.env.example` as a template.

### 4. Development Mode

```bash
yarn dev
```

The app will be available at `http://localhost:5173`.

## Main Pages

- **Home**: A grid of all available auctions with status filtering and compact timers.
- **Auction Details**: Deep dive into item descriptions, high-res images, full bid history, and participation forms.

## Future Enhancements

- 📱 **Mobile App**: Adapt the interface for React Native or enhance PWA features.
- 📊 **User Dashboard**: Track personal bidding history and wins.
- 🌓 **Dark Mode**: Add a sleek dark theme toggle.
- 🌐 **Localization**: Multi-language support (i18next).
