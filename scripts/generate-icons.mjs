import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

// Generate transparent platform assets from the approved master, without a tile.
const root=fileURLToPath(new URL('../',import.meta.url));
const tempRoot=fs.realpathSync(os.tmpdir());
const output=fs.mkdtempSync(path.join(tempRoot,'project-notebook-icons-'));
try{
  execFileSync(process.execPath,[path.join(root,'node_modules/@tauri-apps/cli/tauri.js'),'icon',path.join(root,'assets/branding/logo-master.png'),'--output',output],{cwd:root,stdio:'pipe'});
  fs.mkdirSync(path.join(root,'src-tauri/icons'),{recursive:true});
  fs.mkdirSync(path.join(root,'public'),{recursive:true});
  for(const name of ['icon.ico','icon.png'])fs.copyFileSync(path.join(output,name),path.join(root,'src-tauri/icons',name));
  fs.copyFileSync(path.join(output,'128x128@2x.png'),path.join(root,'public/logo.png'));
  console.log('Updated transparent app logo, PNG, and Windows ICO.');
}finally{
  if(path.dirname(path.resolve(output))!==tempRoot||!path.basename(output).startsWith('project-notebook-icons-'))throw Error('Unexpected icon generation directory');
  fs.rmSync(output,{recursive:true,force:true});
}
