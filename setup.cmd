@echo off
echo Installing dependencies for the Renexus web app...
cd apps\web
yarn install
yarn add --dev eslint@^8.57.0 typescript@5.8.3 @types/react@^18.2.0 @types/node@^22.15.29 @types/react-dom@^18.2.0
echo Dependencies installed successfully. 