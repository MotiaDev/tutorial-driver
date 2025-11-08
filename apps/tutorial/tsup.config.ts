import { defineConfig } from 'tsup'

//
// To ensure compatibility with Vite, you need to:
// 1. Output pure ESM (Node ESM only) or hybrid (both esm + cjs/dist index.js), as Vite's config resolution and dev-server expects an ESM-compatible package.
// 2. Include proper exports in package.json (already set).
// 3. Do NOT bundle peer deps that Vite would resolve itself: react, react-dom.
// 4. Make sure you include `.js` extensions for ESM outputs if you use imports in a Vite context.
// See https://vitejs.dev/guide/build.html#library-mode and https://tsup.egoist.dev/#library-mode
//

export default defineConfig({
  entry: ['./index.tsx'],
  format: ['esm', 'cjs'], // Output both 'esm' (for Vite) and 'cjs'
  dts: true,
  sourcemap: true,
  clean: true,
  external: ['react', 'react-dom'],
  minify: false,
  treeshake: true, // recommended for Vite/esm libs
  outExtension({ format }) {
    // Ensure ESM files use .js extension, which is what Vite expects
    return { js: format === 'esm' ? '.js' : '.cjs' }
  },
})
