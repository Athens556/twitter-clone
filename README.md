# Twitter Clone ("X" Clone) with ML Recommendations

A full-stack social media application modeled after Twitter/X, featuring advanced privacy controls, real-time interactions, and a Machine Learning-powered recommendation engine.

## 🚀 Features

### Core Social Features
- **User Authentication**: Secure Login/Register with JWT.
- **Tweeting**: Create text and image tweets.
- **Interactions**: Like, Retweet, and Comment on tweets.
- **Profiles**: View user profiles, follow/unfollow users, and see mutual connections.
- **Feed**:
  - **Following Tab**: Chronological feed of tweets from people you follow.
  - **For You Tab**: specialized algorithmic feed based on your interests.

### Advanced Features
- **Dynamic Visibility**:
  - Set specific tweets as **Public**, **Followers Only**, or **Private** (Only Me).
  - Change visibility of existing tweets dynamically.
- **Soft Deletes**: Deleting a tweet hides it from the feed but preserves nested comments and context for shared links.
- **Shareable Links**: Unique UUID-based share tokens for every tweet (access varies by visibility).
- **ML Recommendation System**:
  - **User Interests**: Select tags like "Tech", "Art", "Finance" in your profile.
  - **Content-Based Filtering**: The "For You" feed suggests content matching your chosen interests using PostgreSQL array logic.
  - **Synthetic Data**: Includes a seeding script using `@faker-js/faker` to generate realistic users and tagged content.

## 🛠️ Tech Stack

### Frontend
- **React 18** (Vite)
- **CSS Modules / Vanilla CSS** (Dark Mode inspired design)
- **Axios** (API requests)
- **React Router** (Navigation)

### Backend
- **Node.js + Express**
- **Sequelize ORM** (PostgreSQL)
- **Redis** (Caching - Optional/Ready)
- **DiceBear API** (Avatar Generation)
- **Faker.js** (Data Seeding)

### Database
- **PostgreSQL** (Primary DB)
- **Redis** (Session/Cache)

### Testing
- **Jest** (Backend API Testing)
- **Puppeteer** (E2E Frontend Testing)

## 📦 Setup & Installation

### Prerequisites
- Node.js (v18+)
- PostgreSQL installed and running
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/Athens556/twitter-clone.git
cd twitter-clone
```

### 2. Backend Setup
```bash
cd backend
npm install
```
**Configure Environment Variables in `backend/.env`:**
```env
PORT=5000
DATABASE_URL=postgres://postgres:password@localhost:5432/twitter_clone
JWT_SECRET=your_super_secret_key
# REDIS_URL=redis://localhost:6379 (Optional)
```

**Run Database Migrations & Seed Data:**
```bash
# Seed standard ML data (Users + Tagged Tweets)
node scripts/seedMLData.js
```

**Start the Server:**
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```
Access the app at `http://localhost:5173`.

## 🧪 Running Tests

### Backend API Tests
```bash
cd backend
npm test
```
*Runs Jest test suite covering Auth, Tweets, Privacy Rules, and Recommendations.*

### Frontend E2E Tests
```bash
cd frontend
npm run test:e2e
```

## 🧠 ML Recommendation Engine
To see the **For You** feed in action:
1.  Run the seeding script: `node backend/scripts/seedMLData.js`.
2.  Login as a user (or register a new one).
3.  Go to **Profile** and select your interests (e.g., "Tech", "Art").
4.  Navigate to **Home** and click the **For You** tab.
5.  You will see generated tweets matching your tags!

## 📜 License
MIT
