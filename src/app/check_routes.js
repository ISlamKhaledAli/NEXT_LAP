const urls = [
  'http://localhost:3000/products',
  'http://localhost:3000/api/products',
  'http://localhost:3000/pages-products',
  'http://localhost:3000/api/pages-products',
  'http://localhost:3000/auth/signin',
  'http://localhost:3000/api/auth/signin',
  'http://localhost:3000/api/auth/session',
  'http://localhost:3000/api/auth/providers'
];

async function run() {
  console.log('Auditing Routes via fetch...');
  for (const url of urls) {
    try {
      const res = await fetch(url, { headers: { 'Accept': 'application/json, text/html' } });
      const text = await res.text();
      console.log(`URL: ${url}`);
      console.log(`  Status: ${res.status} ${res.statusText}`);
      console.log(`  Content-Type: ${res.headers.get('content-type')}`);
      console.log(`  Snippet: ${text.substring(0, 150).replace(/\s+/g, ' ')}`);
    } catch (err) {
      console.log(`URL: ${url}`);
      console.log(`  Error: ${err.message}`);
      if (err.cause) {
        console.log(`  Cause: ${err.cause.message}`);
      }
    }
  }
}

run();
