import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const basePath = path.join(process.cwd(), 'src', 'assets', 'projects', 'master');
const filesToProcess = [
  'residence-04-01.jpg',
  'residence-05-01.jpg',
  'residence-06-01.jpg',
  'residence-07-01.jpg',
  'residence-08-01.jpg',
  'residence-09-01.jpg'
];

async function processImages() {
  for (const file of filesToProcess) {
    const filePath = path.join(basePath, file);
    if (!fs.existsSync(filePath)) {
      console.log(`Skipping missing file: ${file}`);
      continue;
    }

    const buffer = fs.readFileSync(filePath);
    
    // Subtle refinement:
    // 1. Brighten slightly (exposure correction)
    // 2. Reduce saturation very slightly (more architectural/editorial, less digital pop)
    // 3. Gamma correction (tonal range improvement)
    // 4. Very mild sharpening (clarity)
    // 5. Mild blur before sharpen can act as conservative noise reduction
    const processedBuffer = await sharp(buffer)
      .modulate({
        brightness: 1.05,
        saturation: 0.9,
      })
      .gamma(1.1)
      .blur(0.3) // very conservative noise reduction
      .sharpen({ sigma: 1.2, m1: 0.5, m2: 0.5, x1: 2, y2: 10, y3: 20 }) // conservative sharpening
      .jpeg({ quality: 90, mozjpeg: true })
      .toBuffer();
      
    fs.writeFileSync(filePath, processedBuffer);
    console.log(`Processed: ${file}`);
  }
}

processImages().catch(console.error);
