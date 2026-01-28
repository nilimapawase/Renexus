const { spawn } = require('child_process');
const { kill } = require('process');
const path = require('path');

// Kill any process running on port 3000
const killPort = () => {
  return new Promise((resolve) => {
    const netstat = spawn('netstat', ['-ano', '|', 'findstr', ':3000']);
    let output = '';

    netstat.stdout.on('data', (data) => {
      output += data.toString();
    });

    netstat.on('close', () => {
      const lines = output.split('\n');
      for (const line of lines) {
        if (line.includes('LISTENING')) {
          const pid = line.trim().split(/\s+/).pop();
          if (pid) {
            try {
              kill(parseInt(pid));
            } catch (error) {
              console.error(`Failed to kill process ${pid}:`, error);
            }
          }
        }
      }
      resolve();
    });
  });
};

// Start the Next.js development server
const startServer = async () => {
  await killPort();
  
  const next = spawn('npx', ['next', 'dev', '-p', '3000'], {
    env: {
      ...process.env,
      PORT: '3000'
    }
  });

  next.stdout.on('data', (data) => {
    console.log(data.toString());
  });

  next.stderr.on('data', (data) => {
    console.error(data.toString());
  });

  next.on('close', (code) => {
    console.log(`Next.js server exited with code ${code}`);
  });
};

startServer(); 