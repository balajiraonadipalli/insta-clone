# Fix EAS Build Error on Windows

## Problem
You're getting this error:
```
Invalid src or dest: cp returned EINVAL (cannot copy \\?\C:\Users\balaj to a subdirectory of self C:\Users\balaj\AppData)
```

This is a Windows path issue with EAS Build when the project is in OneDrive or has long paths.

## Solutions

### Solution 1: Use .easignore (Already Added)
I've created a `.easignore` file that excludes problematic directories. Try building again:
```bash
npm run build:android
```

### Solution 2: Move Project to Shorter Path
If Solution 1 doesn't work, move your project to a shorter path:

1. Move project from:
   `C:\Users\balaj\OneDrive\Desktop\RN\cinemaproject\movieapp`
   
2. To something like:
   `C:\Projects\instagram-clone`
   or
   `D:\instagram-clone`

3. Then run:
   ```bash
   cd C:\Projects\instagram-clone
   npm install
   npm run build:android
   ```

### Solution 3: Build from Different Location
Create a symbolic link or copy the project to a shorter path temporarily.

### Solution 4: Use Local Build (Advanced)
If remote build keeps failing, you can build locally:

```bash
# Install Android SDK and build tools first
eas build --platform android --profile preview --local
```

**Note**: This requires Android Studio and Android SDK installed.

### Solution 5: Check OneDrive Sync
OneDrive can cause path issues. Try:
1. Pause OneDrive sync temporarily
2. Move project outside OneDrive folder
3. Build the APK
4. Resume OneDrive sync

## Quick Fix Steps

1. **Try building again** (with .easignore in place):
   ```bash
   npm run build:android
   ```

2. **If still fails**, move project to `C:\Projects\instagram-clone`:
   ```bash
   # Create directory
   mkdir C:\Projects
   
   # Copy project (or move it)
   xcopy /E /I "C:\Users\balaj\OneDrive\Desktop\RN\cinemaproject\movieapp" "C:\Projects\instagram-clone"
   
   # Navigate to new location
   cd C:\Projects\instagram-clone
   
   # Install dependencies
   npm install
   
   # Build
   npm run build:android
   ```

## Why This Happens

Windows has path length limitations and OneDrive can create path resolution issues. EAS Build tries to compress your project, and when paths are too long or contain special characters, it fails.

The `.easignore` file helps by excluding unnecessary files, reducing the project size and avoiding problematic paths.

