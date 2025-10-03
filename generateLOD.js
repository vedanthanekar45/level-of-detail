// scripts/generateLODs.js
import { NodeIO } from '@gltf-transform/core';
import { simplify, cloneDocument } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
import path from 'path';

const io = new NodeIO();

async function generateLODs(inputPath) {
  const baseName = inputPath.replace('.glb', '');
  const doc = await io.read(inputPath);

  const levels = [
    { ratio: 0.5, suffix: '_lod1' },
    { ratio: 0.25, suffix: '_lod2' },
  ];

  for (const level of levels) {
    const lodDoc = cloneDocument(doc);
    await lodDoc.transform(simplify({ 
      ratio: level.ratio,
      simplifier: MeshoptSimplifier
    }));
    const output = `${baseName}${level.suffix}.glb`;
    io.write(output, lodDoc);
    console.log(`Generated ${path.basename(output)} (${level.ratio * 100}% vertices)`);
  }
}

const inputFile = process.argv[2];
if (!inputFile) {
  console.error('Please provide an input .glb file.');
  process.exit(1);
}

await generateLODs(inputFile);
