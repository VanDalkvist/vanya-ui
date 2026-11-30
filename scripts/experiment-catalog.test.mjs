import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,symlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {readExperimentCatalog,statuses,previewCsp} from './experiment-catalog.mjs';

function setup(t){const root=mkdtempSync(join(tmpdir(),'vui-experiment-'));mkdirSync(join(root,'experiments'));t.after(()=>rmSync(root,{recursive:true,force:true}));return root;}
function add(root,id,status='planned',overrides={}){
 const dir=join(root,'experiments',id);mkdirSync(dir);
 const data={publication:'public',title:'Example '+id,question:'A synthetic comparison',status,updated:'2026-11-30',preview:null,...overrides};
 writeFileSync(join(dir,'experiment.json'),JSON.stringify(data));return dir;
}
test('new folders and every status appear; private adjacent files stay out of the projection',t=>{
 const root=setup(t);
 for(const status of statuses)add(root,status,status);
 const dir=add(root,'new-work','running',{preview:{file:'sketch.html',label:'Sketch'}});
 writeFileSync(join(dir,'sketch.html'),'<!doctype html><p>Public specimen</p>');
 writeFileSync(join(dir,'not-for-site.md'),'DO NOT PROJECT');
 const {records,assets}=readExperimentCatalog(root);
 assert.equal(records.length,statuses.length+1);
 assert.deepEqual(new Set(records.map(r=>r.status)),new Set(statuses));
 assert.equal(records.find(r=>r.id==='new-work').preview.url,'/experiment-previews/new-work/sketch.html');
 assert.deepEqual(assets.map(a=>a.name),['experiment-previews/new-work/sketch.html']);
 assert.ok(!JSON.stringify(records).includes('DO NOT PROJECT'));
});
test('missing manifest blocks catalogue build',t=>{const root=setup(t);mkdirSync(join(root,'experiments','new'));assert.throws(()=>readExperimentCatalog(root),/experiment\.json/);});
test('unknown fields and unreviewed publication block catalogue',t=>{
 const root=setup(t);add(root,'bad','planned',{publication:'private'});
 assert.throws(()=>readExperimentCatalog(root),/Public review required/);
});
test('reject traversal, remote URLs and invalid status',t=>{
 for(const file of ['../secret.html','https://example.org/preview.html','/etc/passwd']){
  const root=setup(t);add(root,'bad','planned',{preview:{file,label:'Preview'}});
  assert.throws(()=>readExperimentCatalog(root),/Invalid preview/);
 }
 const root=setup(t);add(root,'bad','unknown');assert.throws(()=>readExperimentCatalog(root),/Invalid status/);
});
test('reject symlink and missing preview',t=>{
 const root=setup(t);const dir=add(root,'bad','draft',{preview:{file:'sketch.html',label:'Sketch'}});
 assert.throws(()=>readExperimentCatalog(root),/sketch\.html/);
 const target=join(root,'outside.html');writeFileSync(target,'<!doctype html><p>Outside</p>');
 symlinkSync(target,join(dir,'sketch.html'));
 assert.throws(()=>readExperimentCatalog(root),/Invalid public experiment file/);
});
test('production headers and preview policy match',()=>{
 const root=resolve(import.meta.dirname,'..');
 const {records}=readExperimentCatalog(root);
 assert.ok(records.some(r=>r.status==='superseded'));
 assert.ok(records.some(r=>r.status==='planned'&&r.preview));
 assert.ok(readFileSync(join(root,'public','_headers'),'utf8').includes('Content-Security-Policy: '+previewCsp));
});
