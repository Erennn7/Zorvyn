import 'dotenv/config';
import app from './src/app.js';
import config from './src/config.js';

app.listen(config.port, () => {
  console.log(`\n🚀 Zorvyn Finance API running on http://localhost:${config.port}`);
  console.log(`📋 Health check: http://localhost:${config.port}/health`);
  console.log(`📡 API base:     http://localhost:${config.port}/api/v1\n`);
});
