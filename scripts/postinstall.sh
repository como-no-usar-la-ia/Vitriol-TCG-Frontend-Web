#!/bin/bash
# Fix @capgo/camera-preview build.gradle for modern Android Gradle Plugin
# The plugin uses deprecated 'proguard-android.txt' which fails with AGP 9+

GRADLE_FILE="node_modules/@capgo/camera-preview/android/build.gradle"

if [ -f "$GRADLE_FILE" ]; then
  sed -i "s/proguard-android\.txt/proguard-android-optimize.txt/g" "$GRADLE_FILE"
  echo "[postinstall] Fixed @capgo/camera-preview proguard config"
fi
