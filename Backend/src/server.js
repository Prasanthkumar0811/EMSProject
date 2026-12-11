// Must be the first import: ES module imports run before this file's code,
// so dotenv.config() further down would load the env too late for app.js.
import 'dotenv/config';

import app from './app.js';
import connectDB from './config/db.js';

const PORT = process.env.PORT || 3000;

await connectDB();

app.listen(PORT, () => {
  console.log(`Server running on PORT ${PORT}`);
});
