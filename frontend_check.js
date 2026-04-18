const fs = require('fs');
const path = require('path');

function checkFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const importRegex = /import\s+.*?\s+from\s+['"](.+?)['"]/g;
  let match;
  while ((match = importRegex.exec(content)) !== null) {
    const dep = match[1];
    if (dep.startsWith('.')) {
      const dir = path.dirname(filePath);
      const possibleExtensions = ['.jsx', '.js', '.css', '/index.js', '/index.jsx'];
      let found = false;
      const fullPath = path.resolve(dir, dep);
      
      if (fs.existsSync(fullPath) && !fs.statSync(fullPath).isDirectory()) {
        found = true;
      } else {
        for (const ext of possibleExtensions) {
          if (fs.existsSync(fullPath + ext)) {
            found = true;
            break;
          }
        }
      }
      if (!found) {
        console.error(`Broken relative import in ${filePath}: ${dep}`);
      }
    }
  }
}

function walk(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      checkFile(fullPath);
    }
  }
}

walk('frontend/src');
console.log('Frontend dependency check complete.');
