import fs from 'fs';
import path from 'path';

const createDirectory = (relativePath) => {
  const fullPath = path.resolve(process.cwd(), relativePath); // Resolve the relative path based on currentDir
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    // console.log(`Directory created: ${fullPath}`);
  }
};

const writeToFile = (filePath: string, data: string): void => {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, data, 'utf-8');
    console.log(`File written to: ${filePath}`);
  } catch (err) {
    console.error(`Failed to write to file: ${filePath}`, err);
  }
};

//List all files recursively (subfolders included)
const listAllFiles = (dir: string): string[] | null => {
  try {
    let results = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        results = results.concat(listAllFiles(fullPath));
      } else {
        results.push(fullPath);
      }
    }
    return results;
  } catch (err) {
    console.error(`Failed to get all files: ${dir}`, err);
    return null;
  }
};

const deleteFile = (filePath: string): void => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (err) {
    console.error(`Failed to delete file: ${filePath}`, err)
  }
};

const deleteDir = (path: string): void => {
  try {
    if (fs.existsSync(path)) {
      fs.rmSync(path, { recursive: true, force: true });
    }
  } catch (err) {
    console.error(`Failed to delete dir: ${path}`, err)
  }
};

export const FileUtils = {
  createDirectory: createDirectory,
  writeToFile: writeToFile,
  listAllFiles: listAllFiles,
  deleteFile: deleteFile,
  deleteDir: deleteDir
}
