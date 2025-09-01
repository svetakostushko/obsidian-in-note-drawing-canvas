import typescript from 'rollup-plugin-typescript2';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import postcss from 'rollup-plugin-postcss';

export default {
  input: 'main.ts',
  output: {
    dir: '.',
    format: 'cjs'
  },
  external: ['obsidian'],
  plugins: [
    nodeResolve(),
    postcss({
      inject: true,        // ⬅️ важно: инжектит CSS в <head>
      minimize: false,     // можешь включить при сборке релиза
    }),
    typescript()
  ]
};
