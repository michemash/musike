set -eu
pnpm --dir server exec esbuild src/hosted.ts --bundle --platform=node --format=esm --banner:js="import { createRequire as musikeRequire } from 'node:module'; const require = musikeRequire(import.meta.url);" --outfile=build/hosted.mjs
pnpm --dir web exec vite build --mode hosted
