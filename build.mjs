import {mkdir,copyFile,readdir} from 'node:fs/promises';
await mkdir('public',{recursive:true});
for (const file of await readdir('.')) {
  if (/^(?:[\w-]+\.(?:webp|svg|css)|(?:app|config|admin|editor|content)\.js|(?:admin|index)\.html)$/.test(file)) await copyFile(file,'public/'+file);
}
