import fs from 'node:fs';
import { deflateSync } from 'node:zlib';

// A small original notebook mark, generated without external design tools.
const size=256, raw=Buffer.alloc((size*4+1)*size);
for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const offset=y*(size*4+1)+1+x*4;
  const book=x>=64&&x<194&&y>=43&&y<213;
  const spine=x>=80&&x<86&&y>=43&&y<213;
  const line=x>=105&&x<168&&((y>=90&&y<97)||(y>=120&&y<127)||(y>=150&&y<157));
  const color=book&&!spine&&!line?[236,240,226]:[75,98,70];
  raw.set([...color,255],offset);
}
function crc32(bytes){let crc=0xffffffff;for(const b of bytes){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return (crc^0xffffffff)>>>0}
function chunk(type,data){const name=Buffer.from(type),length=Buffer.alloc(4),crc=Buffer.alloc(4);length.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([name,data])));return Buffer.concat([length,name,data,crc])}
const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(size,0);ihdr.writeUInt32BE(size,4);ihdr[8]=8;ihdr[9]=6;
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
const header=Buffer.alloc(22);header.writeUInt16LE(1,2);header.writeUInt16LE(1,4);header.writeUInt16LE(1,10);header.writeUInt16LE(32,12);header.writeUInt32LE(png.length,14);header.writeUInt32LE(22,18);
fs.mkdirSync('src-tauri/icons',{recursive:true});fs.writeFileSync('src-tauri/icons/icon.png',png);fs.writeFileSync('src-tauri/icons/icon.ico',Buffer.concat([header,png]));
