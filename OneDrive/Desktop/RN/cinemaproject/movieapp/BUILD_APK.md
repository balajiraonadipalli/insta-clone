# Building APK for Instagram Clone

This guide will help you build an APK file for your Instagram Clone app.

## Prerequisites

1. **Expo Account** (free) - Sign up at [expo.dev](https://expo.dev)
2. **EAS CLI** - Expo Application Services CLI
3. **Node.js** installed

## Step-by-Step Instructions

### Step 1: Install EAS CLI

```bash
npm install -g eas-cli
```

### Step 2: Login to Expo

```bash
eas login
```

Enter your Expo account credentials (create one at expo.dev if you don't have one).

### Step 3: Configure the Project

The `eas.json` file is already created in your project. It's configured to build APK files.

### Step 4: Build the APK

You have two options:

#### Option A: Build Preview APK (Recommended for Testing)
```bash
npm run build:android
```
or
```bash
eas build --platform android --profile preview
```

#### Option B: Build Production APK
```bash
npm run build:android:prod
```
or
```bash
eas build --platform android --profile production
```

### Step 5: Wait for Build to Complete

- The build will start on Expo's servers
- You'll see a build URL in the terminal
- The build typically takes 10-20 minutes
- You'll receive an email when it's complete

### Step 6: Download the APK

1. Visit the build URL shown in the terminal
2. Or go to [expo.dev](https://expo.dev) → Your Project → Builds
3. Click on the completed build
4. Download the APK file

### Step 7: Install on Android Device

1. Transfer the APK file to your Android device
2. Enable "Install from Unknown Sources" in Android settings
3. Tap the APK file to install
4. Open the app!

## Alternative: Local Build (Advanced)

If you want to build locally on your machine:

```bash
eas build --platform android --profile preview --local
```

**Note**: This requires Android SDK and build tools installed on your machine.

## Troubleshooting

### Build Fails
- Check that your `app.json` is properly configured
- Ensure all dependencies are installed (`npm install`)
- Check the build logs on expo.dev for specific errors

### APK Won't Install
- Make sure "Install from Unknown Sources" is enabled
- Check that the APK is for the correct Android version
- Try downloading the APK again

### Need Help?
- Check [EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- Visit [Expo Forums](https://forums.expo.dev/)

## Build Profiles Explained

- **preview**: Builds an APK for testing (faster, no signing required)
- **production**: Builds a signed APK ready for Play Store (requires signing)

For your submission, a **preview** build is sufficient.

