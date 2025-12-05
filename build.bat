@echo off
echo Setting up Android environment...
set ANDROID_HOME=C:\Users\nayak\AppData\Local\Android\Sdk
set PATH=%PATH%;%ANDROID_HOME%\platform-tools

echo Building and running React Native app...
cd /d "c:\Users\nayak\Documents\MahasiswaApp\MahasiswaApp"
npx react-native run-android

pause
