import { NodeIO } from '@gltf-transform/core';
import { simplify, weld, quantize, cloneDocument } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';

async function generateMultipleLODs(inputPath, baseOutputName) {
    const io = new NodeIO().registerExtensions([]);
    
    // Initialize meshoptimizer
    await MeshoptSimplifier.ready;

    // Read the original model once
    const originalDocument = await io.read(inputPath);

    // Define LOD levels (adjust ratios as needed)
    const lodLevels = [
        { name: 'lod1', ratio: 0.3 },  // Medium detail
        { name: 'lod2', ratio: 0.1 },  // Low detail
    ];

    for (const level of lodLevels) {
        console.log(`\n⚙️ Generating ${level.name} (ratio: ${level.ratio})`);

        // Clone the original document so each LOD starts fresh
        const document = await cloneDocument(originalDocument);

        // Pre-optimization (helps simplification perform better)
        await document.transform(weld(), quantize());

        // Run simplification if not the full-detail version
        if (level.ratio < 1.0) {
            try {
                await document.transform(simplify({
                    simplifier: MeshoptSimplifier,
                    ratio: level.ratio,
                    error: 0.02,
                }));
                console.log(`✅ Simplification completed for ${level.name}`);
            } catch (err) {
                console.warn(`⚠️ Simplification failed for ${level.name}:`, err.message);
                continue;
            }
        } else {
            console.log(`(Skipping simplification for ${level.name} — keeping full detail)`);
        }

        // Save the LOD file
        const outputPath = `./${baseOutputName}_${level.name}.glb`;
        io.write(outputPath, document);
        console.log(`💾 Saved: ${outputPath}`);
    }

    console.log('\n🏁 All LOD levels generated successfully.');
}

// Run the generator
await generateMultipleLODs('./models/ship.glb', './models/ship');