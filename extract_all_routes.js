const fs = require('fs');

// Read the backup file
const content = fs.readFileSync('client/src/components/MapView_backup_duplicate.tsx', 'utf8');

// Extract all route objects
const routeRegex = /\{\s*id:\s*\d+,[\s\S]*?\}/g;
const matches = content.match(routeRegex);

if (!matches) {
  console.log('No routes found');
  process.exit(1);
}

console.log(`Found ${matches.length} route objects`);

// Filter out the interface definition (first match is usually the interface)
const routes = matches.filter(match => match.includes('name:') && match.includes('lat:') && match.includes('lng:'));

console.log(`Filtered to ${routes.length} actual route objects`);

// Process and renumber routes with unique IDs
const processedRoutes = routes.map((route, index) => {
  // Clean up the route and assign new sequential ID
  const cleanRoute = route.replace(/id:\s*\d+,/, `id: ${index + 1},`);
  return cleanRoute;
});

// Create the complete routes array
const routesArray = processedRoutes.join(',\n      ');

// Write to file
fs.writeFileSync('all_routes_complete.txt', `[\n      ${routesArray}\n    ]`);

console.log(`Successfully processed ${processedRoutes.length} routes with unique IDs 1-${processedRoutes.length}`);