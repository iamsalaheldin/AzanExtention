/**
 * Build script to copy HTML and CSS files to dist/
 */

const fs = require('fs');
const path = require('path');

function copyFile(src, dest) {
  const destDir = path.dirname(dest);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }
  fs.copyFileSync(src, dest);
  console.log(`Copied: ${src} -> ${dest}`);
}

function copyDirectory(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const files = fs.readdirSync(src);
  files.forEach((file) => {
    const srcPath = path.join(src, file);
    const destPath = path.join(dest, file);
    const stat = fs.statSync(srcPath);

    if (stat.isDirectory()) {
      copyDirectory(srcPath, destPath);
    } else {
      copyFile(srcPath, destPath);
    }
  });
}

// Copy popup files
if (fs.existsSync('src/popup')) {
  copyDirectory('src/popup', 'dist/popup');
}

// Copy options files
if (fs.existsSync('src/options')) {
  copyDirectory('src/options', 'dist/options');
}

console.log('Build complete! HTML and CSS files copied to dist/');

