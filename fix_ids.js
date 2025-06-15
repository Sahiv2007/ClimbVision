const fs = require('fs');

// Read the MapView.tsx file
let content = fs.readFileSync('client/src/components/MapView.tsx', 'utf8');

// Find all location objects and renumber them sequentially
let idCounter = 1;
content = content.replace(/id: \d+,/g, () => {
  return `id: ${idCounter++},`;
});

// Write the file back
fs.writeFileSync('client/src/components/MapView.tsx', content);
console.log(`Fixed all IDs, renumbered to ${idCounter - 1} locations`);