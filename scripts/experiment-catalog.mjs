import {readdirSync, readFileSync, lstatSync} from 'node:fs';
import {join, extname} from 'node:path';

export const statuses = ['planned','running','draft','pass','fail','blocked','deferred','completed','superseded'];
const types = {'.html':'text/html; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'};
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const fileName = /^[a-z0-9]+(?:[.-][a-z0-9]+)*\.(html|png|jpe?g|webp)$/;
export const previewCsp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'; sandbox allow-scripts";
function invariant(value, message) { if (!value) throw new Error(message); }
function exactKeys(value, keys) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value,key));
}
function publicText(value, limit) { return typeof value === 'string' && value.trim().length > 0 && value.length <= limit && !/[\u0000-\u001f]/.test(value); }
function regularFile(path, limit) {
  const stat = lstatSync(path);
  invariant(stat.isFile() && !stat.isSymbolicLink() && stat.size > 0 && stat.size <= limit, 'Invalid public experiment file: '+path);
  return readFileSync(path);
}
function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
}
export function readExperimentCatalog(root) {
  const directory = join(root,'experiments');
  const records = [], assets = [];
  for (const entry of readdirSync(directory,{withFileTypes:true})) {
    invariant(!entry.isSymbolicLink(), 'Symlink in public experiment directory: '+entry.name);
    if (!entry.isDirectory()) continue;
    const id=entry.name, folder=join(directory,id);
    invariant(slug.test(id), 'Invalid experiment id: '+id);
    const manifest=JSON.parse(regularFile(join(folder,'experiment.json'),16*1024).toString('utf8'));
    invariant(exactKeys(manifest,['publication','title','question','status','updated','preview']), 'Invalid manifest fields: '+id);
    invariant(manifest.publication==='public', 'Public review required: '+id);
    invariant(publicText(manifest.title,120) && publicText(manifest.question,360), 'Invalid title/question: '+id);
    invariant(statuses.includes(manifest.status) && validDate(manifest.updated), 'Invalid status/date: '+id);
    let preview=null;
    if (manifest.preview!==null) {
      const {file,label}=manifest.preview;
      invariant(exactKeys(manifest.preview,['file','label']) && typeof file==='string' && fileName.test(file) && publicText(label,80), 'Invalid preview: '+id);
      const ext=extname(file), mime=types[ext];
      const source=regularFile(join(folder,file),2*1024*1024);
      const kind=ext==='.html'?'html':'image';
      if (kind==='html') invariant(/^\s*<!doctype html\s*>/i.test(source.toString('utf8')), 'Preview must be a standalone HTML document: '+id);
      if (ext==='.png') invariant(source.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])), 'Invalid PNG: '+id);
      if (ext==='.jpg'||ext==='.jpeg') invariant(source[0]===255&&source[1]===216&&source[2]===255, 'Invalid JPEG: '+id);
      if (ext==='.webp') invariant(source.toString('ascii',0,4)==='RIFF'&&source.toString('ascii',8,12)==='WEBP', 'Invalid WebP: '+id);
      const name='experiment-previews/'+id+'/'+file;
      assets.push({name,source,mime});
      preview={url:'/'+name,kind,label};
    }
    records.push({id,title:manifest.title,question:manifest.question,status:manifest.status,updated:manifest.updated,preview});
  }
  records.sort((a,b)=>b.updated.localeCompare(a.updated)||a.id.localeCompare(b.id));
  return {records,assets};
}

/** Build-owned projection. Browser and SSR consume the same validated source records. */
export function experimentCatalogPlugin(root) {
  const virtual='virtual:experiment-catalog', resolved='\0'+virtual;
  const headers=res=>{res.setHeader('Content-Security-Policy',previewCsp);res.setHeader('X-Content-Type-Options','nosniff');};
  return {
    name:'vanya-experiment-catalog',
    resolveId(id){if(id===virtual)return resolved;},
    load(id){if(id===resolved)return 'export default '+JSON.stringify(readExperimentCatalog(root).records);},
    generateBundle(){for(const asset of readExperimentCatalog(root).assets)this.emitFile({type:'asset',fileName:asset.name,source:asset.source});},
    configureServer(server){
      server.middlewares.use((req,res,next)=>{
        const path=(req.url??'').split('?')[0];
        if(!path.startsWith('/experiment-previews/'))return next();
        const asset=readExperimentCatalog(root).assets.find(item=>'/'+item.name===path);
        if(!asset){res.statusCode=404;return res.end('Not found');}
        headers(res);res.setHeader('Content-Type',asset.mime);res.end(asset.source);
      });
    },
    configurePreviewServer(server){
      server.middlewares.use((req,res,next)=>{
        if((req.url??'').startsWith('/experiment-previews/'))headers(res);
        next();
      });
    },
  };
}
