import {mkdir,copyFile,readdir,cp} from 'node:fs/promises';
await mkdir('public',{recursive:true});
for (const file of await readdir('.')) {
  if (/^(?:[\w-]+\.(?:webp|svg|css|png|ico)|(?:app|config|admin|editor|content)\.js|(?:admin|index)\.html)$/.test(file)) await copyFile(file,'public/'+file);
}
// Pretendard 1.3.9 (SIL OFL 1.1): official unmodified web subset, self-hosted with its license.
const font='node_modules/pretendard/dist/',out='public/fonts/pretendard-1.3.9/';
await mkdir(out,{recursive:true});
await cp(font+'web/variable/woff2-dynamic-subset',out+'woff2-dynamic-subset',{recursive:true});
await copyFile(font+'web/variable/pretendardvariable-dynamic-subset.css',out+'pretendard.css');
await copyFile('PRETENDARD-LICENSE.txt',out+'LICENSE.txt');
