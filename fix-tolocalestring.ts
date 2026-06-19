import fs from 'fs';
import path from 'path';

function processDirectory(dir: string) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Replace `.toLocaleString()` with `?.toLocaleString()`
      // But we should consider things like `(row.original.basic || 0).toLocaleString()` 
      // or simply replacing `.toLocaleString()` with `?.toLocaleString()` which solves `Cannot read properties of undefined`
      let newContent = content.replace(/\.toLocaleString\(\)/g, '?.toLocaleString()');
      
      if (content !== newContent) {
        // Find if we have `${undefined}` rendering, React renders it as "undefined" string if inside template strings.
        // E.g. `${row.original.basic?.toLocaleString()}` -> `"undefined"` if basic is undefined.
        // It's better to replace `.toLocaleString()` with `?.toLocaleString()`
        fs.writeFileSync(fullPath, newContent, 'utf8');
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

processDirectory(path.join(process.cwd(), 'src'));
