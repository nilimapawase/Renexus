@echo off
echo Testing with minimal Next.js setup...
cd apps\web
mkdir -p src\pages
echo console.log('Creating minimal Next.js app')
echo export default function Home() { return ^<h1^>Hello World^</h1^>; } > src\pages\minimal.js
echo Running Next.js server...
npx next dev -p 3003 