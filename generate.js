import { NodeIO } from '@gltf-transform/core';
import { simplify, weld, quantize } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';

async function generateLODs(inputPath, outputPath) {
    const io = new NodeIO().registerExtensions([]);
    
    // Initialize meshoptimizer
    await MeshoptSimplifier.ready;
    
    const document = await io.read(inputPath);
    const meshes = document.getRoot().listMeshes();

    console.log(`Found ${meshes.length} meshes in ${inputPath}`);

    // Pre-optimization pass (recommended before simplify)
    await document.transform(weld(), quantize());

    //   for (const mesh of meshes) {
    //     console.log(`Simplifying mesh: ${mesh.getName() || '(unnamed mesh)'}`);
    //     try {
    //       await simplify(mesh, {
    //         simplifier: meshopt,
    //         ratio: 0.3,   // 30% of original triangles
    //         error: 0.02,  // Allow some deviation
    //       });
    //     } catch (err) {
    //       console.warn(`Skipping mesh ${mesh.getName()} due to error:`, err.message);
    //     }
    //   }

    console.log('Simplifying all meshes...');
    try {
        await document.transform(simplify({
            simplifier: MeshoptSimplifier,
            ratio: 0.3,
            error: 0.02,
        }));
        console.log('✅ Simplification completed');
        io.write(outputPath, document);
        console.log(`✅ Saved simplified model: ${outputPath}`);
    } catch (err) {
        console.warn('Simplification failed:', err.message);
    }
}

await generateLODs('./models/ship.glb', './ship_lod.glb');