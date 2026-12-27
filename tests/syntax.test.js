import test from 'node:test';
import {execFileSync} from 'node:child_process';
test('il motore WebGL è sintatticamente valido',()=>{
 for(const file of ['src/real-3d.js','src/geometry.js'])
  execFileSync(process.execPath,['--check',file]);
});
