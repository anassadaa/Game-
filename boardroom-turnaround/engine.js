(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Boardroom=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x)), round=Math.round;
const DIVISIONS=[
{id:'equipment',name:'Equipment',base:360,cost:.58,fixed:93,credit:.48,desc:'Longstanding distributors buy small machinery. Price-sensitive but stable.'},
{id:'trade',name:'Trade wholesale',base:430,cost:.83,fixed:112,credit:.91,desc:'The largest sales line. Thin margin and slow-paying corporate accounts.'},
{id:'service',name:'Maintenance',base:210,cost:.30,fixed:78,credit:.30,desc:'Recurring service contracts, trusted technicians and stronger contribution.'}
];
const EVENTS=[
{name:'Quiet market',desc:'No major disruption. The board expects a clear plan.',demand:1,cost:1},
{name:'Steel price surge',desc:'Input prices rise this month. Procurement is warning of margin pressure.',demand:1,cost:1.10},
{name:'Aggressive rival',desc:'A rival promotes discounted equipment. Customer demand softens.',demand:.90,cost:1},
{name:'Maintenance backlog',desc:'Unexpected demand for repairs; capacity and quality matter.',demand:1.06,cost:1,service:1.22},
{name:'Late payer',desc:'A major customer delays collections this month.',demand:1,cost:1,collection:.75},
{name:'Industrial recovery',desc:'New factory orders improve the market outlook.',demand:1.09,cost:1},
{name:'Warranty claims',desc:'Legacy warranty claims require additional cash this month.',demand:.98,cost:1,extra:35},
{name:'Supply normalization',desc:'Materials and freight costs ease.',demand:1.02,cost:.94},
{name:'Export opportunity',desc:'Additional foreign orders raise top-line potential, but customers still need credit.',demand:1.12,cost:1.02},
{name:'Customer budget freeze',desc:'Clients pause capital purchases; recurring maintenance remains resilient.',demand:.86,cost:1,service:1.06},
{name:'Renewal season',desc:'Maintenance renewals lift demand.',demand:1.03,cost:1,service:1.18},
{name:'Year-end rush',desc:'Orders pick up ahead of the financial year close.',demand:1.11,cost:1.04}
];
function newGame(seed=42){
 let rng=seed>>>0, pool=[1,2,3,4,5,6,7,8,9,10,11];
 for(let i=pool.length-1;i>0;i--){rng=(Math.imul(rng,1664525)+1013904223)>>>0;let j=rng%(i+1);[pool[i],pool[j]]=[pool[j],pool[i]]}
 return {version:1,seed,month:1,cash:360,ar:1050,debt:1800,morale:63,trust:56,quality:60,sales:100,audited:false,restructured:false,sold:false,cut:false,overhaul:false,events:[0,...pool],history:[],ending:null};
}
const ACTIONS=[
['audit','Forensic review','Finance','25','Find the profit-to-cash disconnect and unlock the lender proposal.'],
['collections','Collect overdue invoices','Finance','18','Focus an internal collections team; collect 24% more of opening receivables this month.'],
['restructure','Refinance the balloon','Lender','45','After the review, move the $600k maturity beyond this campaign. Interest and monthly principal fall, but debt remains.'],
['sell','Sell wholesale division','Portfolio','+390','Sell the low-margin wholesale operation; collect $390k, remove its costs and sales permanently. Existing invoices remain yours.'],
['cut','Restructure head office','People','95','One-time severance; reduce monthly overhead by $65k. Morale and trust fall immediately.'],
['train','Coach and retain staff','People','42','Improve morale and product quality. Better capacity supports future revenue.'],
['overhaul','Modernize service equipment','Operations','145','Raise service capacity and quality in later months; ongoing efficiency improves.'],
['sales','Win service contracts','Growth','55','Invest in sales relationships; lift future demand and customer trust.'],
['repay','Voluntary debt payment','Lender','150','Reduce debt by up to $150k above scheduled principal, conserving future interest.']
];
function availableActions(s){return ACTIONS.map(([id,title,group,cost,desc])=>{
 let eligible=true,why='';
 if(id==='audit'&&s.audited){eligible=false;why='Review complete';}
 if(id==='restructure'&&(!s.audited||s.restructured||s.month>3)){eligible=false;why=s.restructured?'Already refinanced':s.month>3?'Maturity window has closed':'Requires the forensic review';}
 if(id==='sell'&&(s.sold||!s.audited)){eligible=false;why=s.sold?'Division sold':'Requires the forensic review';}
 if(id==='cut'&&s.cut){eligible=false;why='Restructure completed';}
 if(id==='overhaul'&&s.overhaul){eligible=false;why='Equipment modernized';}
 if(id==='repay'&&(s.cash<200||s.debt<=40)){eligible=false;why='Requires $200k opening cash and outstanding debt';}
 return {id,title,group,cost,desc,eligible,why};
});}
function event(s){return EVENTS[s.events[Math.min(s.month-1,11)]||0]}
function advance(state,plan={}){
 if(state.ending)throw Error('Campaign ended');
 const actions=plan.actions||[],price=plan.price||'hold',terms=plan.terms||'standard';
 if(!['discount','hold','premium'].includes(price)||!['tight','standard','generous'].includes(terms))throw Error('Invalid policy');
 if(!Array.isArray(actions)||actions.length>2||new Set(actions).size!==actions.length)throw Error('Use up to two distinct actions');
 const available=availableActions(state);
 if(actions.some(id=>!available.some(a=>a.id===id&&a.eligible)))throw Error('Unavailable action');
 const s=JSON.parse(JSON.stringify(state)),e=event(s),notes=[],cashOpen=s.cash,arOpen=s.ar,debtOpen=s.debt;
 let actionCash=0,investmentCash=0,extraCollect=0,borrowed=0,voluntary=0;
 for(const id of actions){
  switch(id){
   case 'audit':s.audited=true;actionCash-=25;s.trust+=3;notes.push('The review identifies wholesale as the largest source of overdue receivables and weak contribution. Bank refinancing and a sale are now possible.');break;
   case 'collections':actionCash-=18;extraCollect=.24;s.trust-=2;notes.push('Finance called overdue customers. Collections accelerated; a few customers complained.');break;
   case 'restructure':s.restructured=true;actionCash-=45;s.trust+=5;notes.push('The bank extended the balloon outside the 12-month campaign. Future interest drops to 0.8% per month and principal to $25k.');break;
   case 'sell':s.sold=true;investmentCash+=390;s.morale-=8;s.trust-=4;notes.push('Wholesale was sold for $390k net cash. Its revenue and costs disappear, but historical receivables are retained.');break;
   case 'cut':s.cut=true;actionCash-=95;s.morale-=14;s.trust-=5;notes.push('Head-office restructure saves $65k monthly. Staff are anxious about further changes.');break;
   case 'train':actionCash-=42;s.morale+=11;s.quality+=7;notes.push('Training and retention lift morale and reliability.');break;
   case 'overhaul':s.overhaul=true;investmentCash-=145;s.quality+=12;s.morale+=3;notes.push('New service equipment improves recurring maintenance capacity.');break;
   case 'sales':actionCash-=55;s.sales+=9;s.trust+=5;notes.push('New service relationships strengthen the pipeline and reputation.');break;
   case 'repay':voluntary=Math.min(150,Math.max(0,s.debt-40));notes.push('Extra principal payment lowers future interest.');break;
  }
 }
 s.morale=clamp(s.morale,0,100);s.trust=clamp(s.trust,0,100);s.quality=clamp(s.quality,0,100);s.sales=clamp(s.sales,70,150);
 const priceEffect={discount:{volume:1.16,unit:.92,trust:2},hold:{volume:1,unit:1,trust:0},premium:{volume:.86,unit:1.12,trust:-3}}[price];
 const termEffect={tight:{volume:.94,credit:.65,trust:-1,collect:.50},standard:{volume:1,credit:1,trust:0,collect:.44},generous:{volume:1.08,credit:1.10,trust:1,collect:.36}}[terms];
 let revenue=0,cogs=0,directFixed=0,creditSales=0,divisions=[];
 for(const d of DIVISIONS){
  if(d.id==='trade'&&s.sold){divisions.push({...d,revenue:0,cogs:0,fixed:0,contribution:0,sold:true});continue}
  const factor=(.82+s.morale*.0025)*(.80+s.trust*.0035);
  const cap=d.id==='service'?((s.overhaul?1.29:1)*(s.quality>=75?1.08:1)*(e.service||1)):1;
  const qualityCost=d.id==='service'?(1-(s.quality-60)*.002):1;
  const volume=d.base*factor*e.demand*cap*(s.sales/100)*priceEffect.volume*termEffect.volume;
  const rev=round(volume*priceEffect.unit),cost=round(volume*d.cost*e.cost*qualityCost),credit=round(rev*clamp(d.credit*termEffect.credit,0,.98));
  revenue+=rev;cogs+=cost;directFixed+=d.fixed;creditSales+=credit;
  divisions.push({...d,revenue:rev,cogs:cost,fixed:d.fixed,contribution:rev-cost-d.fixed,sold:false});
 }
 const admin=s.cut?70:135,extras=e.extra||0,ebitda=revenue-cogs-directFixed-admin-extras;
 const writeOff=e.name==='Late payer'?Math.min(arOpen,round(arOpen*.035)):0;
 const arCollections=Math.min(arOpen-writeOff,round((arOpen-writeOff)*clamp(termEffect.collect*(e.collection||1)+extraCollect,0,.92)));
 const currentCashSales=revenue-creditSales,operatingCash=currentCashSales+arCollections-cogs-directFixed-admin-extras;
 s.ar=arOpen+creditSales-arCollections-writeOff;
 const interest=round(debtOpen*(s.restructured?.008:.012)),balloon=(!s.restructured&&s.month===3)?600:0;
 const principal=Math.min(debtOpen+borrowed,(s.restructured?25:40)+balloon+voluntary);
 const financeCash=borrowed-interest-principal;
 s.debt=debtOpen+borrowed-principal;
 s.cash=cashOpen+operatingCash+financeCash+investmentCash+actionCash;
 s.morale=clamp(s.morale+(ebitda<0?-3:ebitda>75?2:0)- (s.cash<80?3:0),0,100);
 s.trust=clamp(s.trust+priceEffect.trust+termEffect.trust+(s.quality>=75?1:0)-(s.cash<50?4:0),0,100);
 s.quality=clamp(s.quality-(s.morale<40?5:s.morale<60?2:0),0,100);
 const record={month:s.month,event:e.name,actions,price,terms,cashOpen,arOpen,debtOpen,revenue,cogs,directFixed,admin,extras,creditSales,currentCashSales,arCollections,writeOff,ebitda,operatingCash,interest,balloon,principal,borrowed,financeCash,investmentCash,actionCash,cashClose:s.cash,arClose:s.ar,debtClose:s.debt,divisions,notes,morale:s.morale,trust:s.trust,quality:s.quality};
 s.history.push(record);s.month++;
 if(s.cash<0)s.ending={code:'insolvent',title:'Insolvency',desc:'The company failed to meet its cash obligations. The board appointed an administrator. Study the cash bridge, then try a new strategy.'};
 else if(s.month>12){const last=s.history.slice(-3);const avg=last.reduce((n,l)=>n+l.ebitda,0)/last.length;const condition=s.cash>=250&&s.morale>=52&&avg>=35;
  s.ending=condition?{code:'turnaround',title:'Turnaround achieved',desc:'The company survived the year, rebuilt liquidity and returned to sustainable operating profitability.'}:{code:'fragile',title:'You survived — barely',desc:'The company paid its obligations, but profitability, liquidity or morale is still fragile. The board expects more.'};}
 return s;
}
function metrics(s){const recent=s.history.slice(-3),ebitda=recent.length?round(recent.reduce((sum,r)=>sum+r.ebitda,0)/recent.length):null;return {value:Math.max(0,s.cash+s.ar*.65-s.debt+Math.max(0,ebitda||0)*36),ebitda,runway:s.cash<0?0:Math.floor(s.cash/Math.max(30,recent.length?-Math.min(0,round(recent.reduce((n,l)=>n+(l.operatingCash+l.financeCash),0)/recent.length)):130)),balloon:!s.restructured&&s.month<=3?600:0};}
return {newGame,advance,availableActions,metrics,event,DIVISIONS,EVENTS};
});
