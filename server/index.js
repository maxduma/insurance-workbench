// @ts-check
const { createApp } = require('./app');

const port = Number(process.env['PORT'] ?? 3001);
createApp().listen(port, () => {
  console.log(`Mock API ready on http://localhost:${port}/api`);
});
