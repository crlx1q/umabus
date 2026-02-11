import fs from 'node:fs';
import path from 'node:path';

const manifest = [
  {
    name: 'Kenney City Kit (CC0)',
    url: 'https://kenney.nl/assets/city-kit-roads',
    target: 'src/assets/external/kenney-city-kit',
  },
  {
    name: 'Poly Pizza Vehicles (CC0-like free use)',
    url: 'https://poly.pizza/',
    target: 'src/assets/external/poly-pizza',
  },
  {
    name: 'Ambient sounds by Pixabay (royalty-free)',
    url: 'https://pixabay.com/sound-effects/',
    target: 'src/assets/external/audio',
  },
];

fs.mkdirSync(path.resolve('src/assets/external'), { recursive: true });
fs.writeFileSync('src/assets/external/ASSET_MANIFEST.json', JSON.stringify(manifest, null, 2));
console.log('Asset manifest generated: src/assets/external/ASSET_MANIFEST.json');
console.log('Download manually due to source-specific licenses. Project runs with procedural placeholders.');
