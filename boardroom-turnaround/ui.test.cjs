'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const E=require('./engine.js'),source=fs.readFileSync(path.join(__dirname,'ui.js'),'utf8'),KEY='boardroom_turnaround_v1';
function environment(save){
 const nodes=new Map(),store=new Map(save?[[KEY,JSON.stringify(save)]]:[]),attrs=new Map();
 function get(id){
  if(!nodes.has(id)){const el={id,style:{},hidden:false,open:false,disabled:false,dataset:{},classList:{toggle(){},add(){},remove(){}},innerHTML:'',textContent:'',setAttribute(k,v){attrs.set(id+':'+k,v)},showModal(){this.open=true},close(){this.open=false},insertAdjacentHTML(_,html){this.innerHTML+=html}};nodes.set(id,el)}
  return nodes.get(id)
 }
 const document={getElementById:get,querySelectorAll(sel){if(sel==='[data-action]')return E.availableActions(save||E.newGame(42)).map(a=>{const n=get('action-'+a.id);n.dataset.action=a.id;return n});return ['decision','finance','divisions','journal'].map(t=>{let n=get('tab-'+t);n.dataset.tab=t;return n})}};
 const context=vm.createContext({Boardroom:E,document,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},window:{scrollTo(){}},console});
 vm.runInContext(source,context);
 return {get,store,context,snapshot:()=>JSON.parse(store.get(KEY)),read:expr=>vm.runInContext(expr,context)}
}
const monthOne=()=>E.advance(E.newGame(42),{actions:['audit','collections'],price:'premium',terms:'tight'});
test('fresh entry starts at month one',()=>{const t=environment();t.get('begin').onclick();assert.equal(t.snapshot().month,1)});
test('landing-page new-run guard and cancel retain existing storage; explicit reset works',()=>{const state=monthOne(),t=environment(state);t.get('begin').onclick();assert.equal(t.get('restartDialog').open,true);assert.deepEqual(t.snapshot(),state);t.get('cancelReset').onclick();assert.equal(t.get('restartDialog').open,false);assert.deepEqual(t.snapshot(),state);t.get('begin').onclick();t.get('sameSeed').onclick();assert.equal(t.snapshot().month,1);assert.equal(t.snapshot().history.length,0)});
test('resume preserves last committed policies and exact cash forecast',()=>{const state=monthOne(),t=environment(state);t.get('resume').onclick();assert.equal(t.read('plan.price'),'premium');assert.equal(t.read('plan.terms'),'tight');assert.equal(t.read('plan.actions.length'),0);const predicted=E.advance(state,{actions:[],price:'premium',terms:'tight'}).cash;assert(t.get('forecast').innerHTML.includes('$'+predicted+'k'));assert.deepEqual(t.snapshot(),state)});
test('compact forecast follows actions, matches main cash, and commits once',()=>{const t=environment();t.get('begin').onclick();const html=t.get('decision').innerHTML;assert(html.includes('id="compactForecast"'));assert(html.indexOf('id="compactForecast"')>html.indexOf('class="actions"'));t.get('price').onchange({target:{value:'premium'}});t.get('terms').onchange({target:{value:'tight'}});t.get('action-audit').onclick();t.get('action-collections').onclick();const expected=monthOne().cash;assert.equal(t.get('compactCash').textContent,'$'+expected+'k');assert(t.get('forecast').innerHTML.includes('$'+expected+'k'));t.get('compactAdvance').onclick();assert.equal(t.snapshot().month,2);assert.equal(t.snapshot().cash,expected)});
