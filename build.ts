import { build } from 'vite';
import react from '@vitejs/plugin-react';
import terser from '@rollup/plugin-terser';
import { fileURLToPath } from 'url';
import fs from 'fs';
import path from 'path';
import { libInjectCss } from 'vite-plugin-lib-inject-css';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const componentNames: Array<string> = [ 'Spinner', 'Counter', 'Tooltip', 'Ranking', 'Pie', 'TimeLine' ];

componentNames.forEach(async (componentName: string): Promise<void> => {
  await build({
    plugins: [ react(), libInjectCss() ],
    configFile: false,
    root: '.',
    build: {
      minify: 'terser',
      assetsInlineLimit: 0,
      emptyOutDir: false,
      lib: {
        entry: path.resolve(__dirname, `src/lib/components/${ componentName }/${ componentName }.tsx`),
        formats: [ 'es' ],
        fileName: componentName
      },
      outDir: `./dist/components/${ componentName }`,
      rollupOptions: {
        external: [ 'react', 'react-dom', 'react/jsx-runtime', '../Spinner/Spinner', '../Tooltip/Tooltip', /\.gif\?url$/ ],
        plugins: [ terser({
          compress: {
            passes: 3,
            pure_getters: true
          },
          format: {
            comments: false,
            preserve_annotations: false
          },
          mangle: {
            toplevel: true
          }
        }) ],
        output: {
          globals: {
            react: 'React',
            'react-dom': 'React-dom',
            'react/jsx-runtime': 'react/jsx-runtime'
          },
          minifyInternalExports: true
        }
      }
    }
  });
});

fs.copyFileSync('src/lib/components/Spinner/spinner.gif', 'dist/components/Spinner/spinner.gif');
