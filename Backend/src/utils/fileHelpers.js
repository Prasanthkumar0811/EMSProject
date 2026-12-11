import fs from 'node:fs/promises';
import path from 'node:path';

const UPLOAD_DIR = 'uploads';

// Delete an uploaded file; a missing file is not an error.
const removeUploadedFile = async (filename) => {
  if (!filename) return;
  try {
    await fs.unlink(path.join(UPLOAD_DIR, path.basename(filename)));
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('Failed to delete uploaded file:', error.message);
    }
  }
};

export { UPLOAD_DIR, removeUploadedFile };
