// @ts-check
const { createApp } = require('./app');

// Not `PORT`: dev tooling often sets it for the web server.
const port = Number(process.env['API_PORT'] ?? 3001);
createApp().listen(port, () => {
  console.log(`Mock API ready on http://localhost:${port}/api`);
});
