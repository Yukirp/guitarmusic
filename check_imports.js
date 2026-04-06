const fs = require('fs');
const path = require('path');

// Collect all files
const allFiles = [];
const fileMap = {};

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walkDir(fullPath);
    } else if (file.endsWith('.js') && !file.includes('phaser.min')) {
      allFiles.push(fullPath);
      fileMap[fullPath] = file;
    }
  });
}

walkDir('./src');
allFiles.push('./main.js');

// Extract imports from each file
const importPattern = /import\s+(?:{[^}]*}|\w+(?:\s+as\s+\w+)?)\s+from\s+["']([^"']+)["']/g;
const exports = {};

allFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf-8');
  const lines = content.split('\n');
  
  // Find exports in this file
  exports[file] = [];
  lines.forEach(line => {
    if (line.match(/export\s+(class|function|const|let|var)\s+(\w+)/)) {
      const match = line.match(/export\s+(?:class|function|const|let|var)\s+(\w+)/);
      if (match) exports[file].push(match[1]);
    }
    if (line.match(/export\s+{[^}]*}/)) {
      const match = line.match(/export\s+{\s*([^}]+)\s*}/);
      if (match) {
        match[1].split(',').forEach(item => {
          exports[file].push(item.trim().split(/\s+as\s+/)[0]);
        });
      }
    }
    if (line.match(/export\s+const\s+(\w+)\s*=/)) {
      const match = line.match(/export\s+const\s+(\w+)\s*=/);
      if (match) exports[file].push(match[1]);
    }
  });
});

// Check imports
const issues = [];

allFiles.forEach(file => {
  const content = fs.readFileSync(file, 'utf-8');
  let match;
  const importPattern = /import\s+(?:{([^}]*)}|(\w+)(?:\s+as\s+(\w+))?)\s+from\s+["']([^"']+)["']/g;
  
  while ((match = importPattern.exec(content)) !== null) {
    const destructured = match[1];
    const defaultImport = match[2];
    const importedNames = destructured ? destructured.split(',').map(s => s.trim().split(/\s+as\s+/)[0]) : [defaultImport];
    const importPath = match[4];
    
    // Resolve path
    const resolvedPath = path.resolve(path.dirname(file), importPath);
    let targetFile = resolvedPath;
    if (!targetFile.endsWith('.js')) targetFile += '.js';
    
    // Check if file exists
    if (!fs.existsSync(targetFile)) {
      issues.push(`FILE NOT FOUND: ${file} -> imports from "${importPath}" (resolved to: ${targetFile})`);
    } else {
      // Check if exported symbols exist
      const available = exports[targetFile] || [];
      importedNames.forEach(name => {
        if (name && !available.includes(name) && name !== '*') {
          issues.push(`SYMBOL NOT EXPORTED: ${file} imports "${name}" from ${importPath}, but ${importPath} doesn't export it`);
        }
      });
    }
  }
});

if (issues.length === 0) {
  console.log('All imports are valid!');
} else {
  issues.forEach(issue => console.log(issue));
}
