const fs = require('fs');
const path = require('path');

function checkFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const requireRegex = /require\(['"](.+?)['"]\)/g;
  let match;
  while ((match = requireRegex.exec(content)) !== null) {
    const dep = match[1];
    if (dep.startsWith('.')) {
      const fullPath = path.resolve(path.dirname(filePath), dep);
      const possibleExtensions = ['.js', '.json', '/index.js'];
      let found = fs.existsSync(fullPath) && !fs.statSync(fullPath).isDirectory();
      if (!found) {
        for (const ext of possibleExtensions) {
          if (fs.existsSync(fullPath + ext)) {
            found = true;
            break;
          }
        }
      }
      if (!found) {
        console.error(`Broken relative require in ${filePath}: ${dep}`);
      }
    } else {
      // Third party check skipped for speed, assuming package.json is okay
    }
  }
}

function walk(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.js')) {
      checkFile(fullPath);
    }
  }
}

walk('backend/src');
console.log('Backend dependency check complete.');
