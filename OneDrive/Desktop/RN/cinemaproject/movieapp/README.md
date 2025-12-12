# Instagram Clone - React Native App

A modern Instagram clone built with React Native (Expo), featuring Firebase integration for real-time posts, likes, and image storage.

## 📱 Features

### Core Features
- ✅ **Home Feed Screen** - Scrollable list of posts with user info, images, captions, and like functionality
- ✅ **Add Post Screen** - Upload images from gallery with captions
- ✅ **Profile Screen** - User profile with bio and grid view of posts
- ✅ **Bottom Tab Navigation** - Clean navigation between Home, Add Post, and Profile

### Bonus Features
- ✅ **Story Bar** - Instagram-style story previews at the top of feed
- ✅ **Like Animation** - Smooth spring animations when liking posts
- ✅ **Comment Modal** - Modal for viewing and adding comments
- ✅ **Firebase Integration** - Real-time Firestore database and Storage for images
- ✅ **AsyncStorage** - Local persistence for user data

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Expo CLI
- Firebase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd movieapp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Enable Firestore Database and Storage
   - Copy your Firebase config
   - Update `config/firebase.ts` with your configuration

   See [SETUP.md](./SETUP.md) for detailed Firebase setup instructions.

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Run on your device**
   - Press `a` for Android emulator
   - Press `i` for iOS simulator
   - Scan QR code with Expo Go app on your phone

## 📦 Building APK

### Quick Start
1. **Install EAS CLI**: `npm install -g eas-cli`
2. **Login**: `eas login` (create account at expo.dev if needed)
3. **Build APK**: `npm run build:android`
4. **Download**: Visit the build URL or expo.dev dashboard

### Detailed Instructions
See [BUILD_APK.md](./BUILD_APK.md) for complete step-by-step guide.

### Build Commands
- **Preview APK** (for testing): `npm run build:android`
- **Production APK** (for Play Store): `npm run build:android:prod`

## 🏗️ Project Structure

```
movieapp/
├── app/
│   ├── (tabs)/
│   │   ├── index.tsx          # Home Feed Screen
│   │   ├── addpost.tsx        # Add Post Screen
│   │   ├── Profile.tsx        # Profile Screen
│   │   └── _layout.tsx        # Tab Navigation
│   └── _layout.tsx            # Root Layout
├── components/
│   └── CommentModal.tsx       # Comment Modal Component
├── config/
│   └── firebase.ts            # Firebase Configuration
├── context/
│   └── AppContext.tsx         # Global State Management
└── SETUP.md                   # Detailed Setup Guide
```

## 🛠️ Tech Stack

- **React Native** - Mobile app framework
- **Expo** - Development platform
- **TypeScript** - Type safety
- **Firebase** - Backend (Firestore + Storage)
- **React Navigation** - Navigation
- **NativeWind** - Tailwind CSS for React Native
- **Expo Image Picker** - Image selection
- **AsyncStorage** - Local data persistence

## 📝 Firebase Setup

1. Create a Firebase project
2. Enable Firestore Database (start in test mode)
3. Enable Storage
4. Update `config/firebase.ts` with your config:

```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

See [SETUP.md](./SETUP.md) for complete Firebase configuration.

## 🎨 UI/UX Features

- Modern Instagram-inspired design
- Smooth animations and transitions
- Responsive layout
- Clean and intuitive interface
- Consistent color scheme and spacing

## 📱 Screenshots

The app includes:
- **Home Feed**: Posts with like, comment, and share buttons
- **Add Post**: Image picker with caption input
- **Profile**: User info and post grid

## 🔧 Configuration

### Firebase Rules (Development)
Update your Firestore and Storage rules in Firebase Console for production use.

### App Configuration
- App name: `movieapp`
- Package: `com.balajiraonadipalli.movieapp`
- Version: `1.0.0`

## 📄 License

This project is created for evaluation purposes.

## 👤 Author

Built as part of a React Native development task.

## 📧 Submission

For submission details, refer to the task requirements.

---

**Note**: Make sure to configure Firebase before running the app. The app requires Firebase for posts, images, and real-time updates.
