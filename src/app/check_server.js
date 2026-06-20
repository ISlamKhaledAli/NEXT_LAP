const { spawn } = require('child_process');
const http = require('http');

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function fetchUrl(url) {
  return new Promise((resolve) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    }).on('error', err => resolve({ error: err.message }));
  });
}

async function run() {
  console.log('Starting Next.js in dev mode on port 3001...');
  const nextDev = spawn('npx', ['next', 'dev', '-p', '3001'], {
    cwd: 'c:\\Users\\khale\\OneDrive\\Desktop\\Next\\small-store',
    shell: true,
    env: { ...process.env, PORT: '3001' }
  });

  let output = '';
  nextDev.stdout.on('data', (data) => {
    output += data.toString();
  });
  nextDev.stderr.on('data', (data) => {
    output += data.toString();
  });

  // Wait 10 seconds for server to start
  await wait(10000);
  console.log('Next.js output so far:\n', output);

  console.log('Fetching /pages-products...');
  const resProducts = await fetchUrl('http://localhost:3001/pages-products');
  console.log('Products response status:', resProducts.status);
  
  console.log('Fetching /auth/signin...');
  const resSignin = await fetchUrl('http://localhost:3001/auth/signin');
  console.log('Signin response status:', resSignin.status);
  if (resSignin.body) {
    console.log('Signin body snippet:', resSignin.body.substring(0, 1000));
  }

  console.log('Killing Next.js dev server...');
  nextDev.kill();
  
  console.log('All dev server output:\n', output);
}

run();
