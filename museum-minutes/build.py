from pathlib import Path
root=Path('dist')
src=Path('src/index.html').read_text()
src=src.replace('Free prototype · Original fictional puzzles · AI-assisted creation, logic-checked · No sign-in, tracking scripts or payments in this game','Free prototype · Original fictional puzzles · AI-assisted creation, logic-checked · No payments or sign-in. Anonymous aggregate page statistics may be used to measure interest.')
src=src.replace('If you’re playing on itch.io, leave a comment on the project page with your favourite case and whether you’d like a full mystery puzzle book. Honest feedback is welcome.','Would you consider buying a Kindle book with 30 new mysteries for US$4.99? This is just a non-binding interest check; nothing is for sale. <div class="actions"><a class="primary vote" href="/vote/yes/">Yes, I would consider it</a><a class="secondary vote" href="/vote/maybe/">Maybe</a><a class="secondary vote" href="/vote/no/">No</a></div>')
src=src.replace('</style>', '.vote{font:inherit;display:block;padding:12px 16px;border-radius:9px;border:1px solid var(--edge);text-decoration:none;color:inherit;min-height:48px}.vote.primary{color:#15241e}.vote:focus-visible{outline:3px solid var(--gold);outline-offset:3px}</style>')
src=src.replace('<section id="intro">','<section id="intro" hidden>').replace('<footer class="fine">','<section class="screen" id="thanks" hidden><h2>Thank you, detective.</h2><p>Your anonymous response helps us decide whether to create the full book. There is nothing to buy today.</p><a class="vote secondary" href="/">Return to the casebook</a></section><footer class="fine">')
src=src.replace("['intro','game','finish']","['intro','game','finish','thanks']")
src=src.replace("$('start').onclick=()=>{i=0;solved=0;openCase();};","$('start').onclick=()=>{location.href='/play/';};")
src=src.replace("$('score').textContent=solved+' / '+data.length;actionScreen('finish');$('reset').focus();","try{sessionStorage.setItem('museumSolved',String(solved));}catch{} location.href='/finished/';")
src=src.replace("$('reset').onclick=()=>{i=0;solved=0;actionScreen('intro');$('start').focus();};","$('reset').onclick=()=>{location.href='/';};\nconst route=location.pathname;if(route.startsWith('/play')){openCase();}else if(route.startsWith('/finished')){let score=null;try{score=sessionStorage.getItem('museumSolved')}catch{} $('score').textContent=score===null?'Complete':score+' / '+data.length;actionScreen('finish');}else if(route.startsWith('/vote/')){actionScreen('thanks');}else{actionScreen('intro');}")
for route in ('','play','finished','vote/yes','vote/maybe','vote/no'):
 d=root/route;d.mkdir(parents=True,exist_ok=True);(d/'index.html').write_text(src)
print('Six static pages generated.')
