"use strict";
const $ = sel=>document.querySelector(sel)
const icons={
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',moon:'<path d="M20.6 14A9 9 0 0 1 10 3.4 9 9 0 1 0 20.6 14Z"/>',paper:'<rect x="5" y="4" width="16" height="16" rx="1"/><path d="M5 20H4a2 2 0 0 1-2-2V7m7 1h8m-8 4h3m-3 4h3m3-4h2v4h-2z"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4m8-4v4"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6zM17 12h1"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><circle cx="5" cy="12" r="3"/><path d="m8 10.5 7.2-4M8 13.5l7.2 4"/>',
  x:'<path d="m5 5 14 14M19 5 5 19"/>',
  prev:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
  play:'<path fill="currentColor" stroke="none" d="M6.5 3.6v16.8L20 12z"/>',
  movie:'<rect x="2" y="5.5" width="13.5" height="13" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',
  zoom:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 16 5-5 6 6 3-3 4 4"/><circle cx="15" cy="9" r="1.5"/>'
}
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(s=>s.innerHTML=icon(s.dataset.icon))
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const root=document.documentElement, pick=$('#month'), format=$('#format')
const params=new URLSearchParams(location.search)
const readPref=k=>{try{return localStorage.getItem('paper.'+k)}catch{return null}}
const savePref=(k,v)=>{try{localStorage.setItem('paper.'+k,v)}catch{}}
const skins=Array.from(format.options,o=>o.value)
const chosen=(k,options,fallback)=>[params.get(k),readPref(k)].find(v=>options.includes(v))||fallback
let skin=chosen('style',skins,edition.defaultFormat)
let ta=chosen('lang',['en','ta'],'en')==='ta'
let night=chosen('mode',['dark','light'],matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')==='dark'
const t=(en,tm)=>ta?tm:en
const value=pair=>Array.isArray(pair)?pair[ta?1:0]:pair
const lang=()=>ta?'ta':'en'
const months=['ஜனவரி','பிப்ரவரி','மார்ச்','ஏப்ரல்','மே','ஜூன்','ஜூலை','ஆகஸ்ட்','செப்டம்பர்','அக்டோபர்','நவம்பர்','டிசம்பர்']
const monthOnly=i=>t(new Date(i.month+'-01T12:00:00Z').toLocaleDateString('en-US',{month:'long',timeZone:'UTC'}),months[Number(i.month.slice(-2))-1])
const mon=i=>monthOnly(i)+' '+i.month.slice(0,4)
const stamp=i=>i.partial?t(i.partial,i.partialTa||mon(i)):i.through<new Date(+i.month.slice(0,4),+i.month.slice(5),0).getDate()?t('Through '+monthOnly(i)+' '+i.through+', '+i.month.slice(0,4),monthOnly(i)+' '+i.through+' வரை · '+i.month.slice(0,4)):mon(i)
const volume=i=>t('Vol. I · No. ','மலர் 1 · இதழ் ')+String(i.no).padStart(2,'0')
const navItems={front:['Front Page','முகப்பு'],stories:['Stories','செய்திகள்'],photos:['Photos','படங்கள்'],videos:['Videos','காணொளி'],archive:['Archives','இதழ்கள்'],family:['Our Family','குடும்பம்']}
const sectionLabel=(k,v)=>!ta&&['front','family'].includes(k)?'<span class="wide">'+v+'</span><span class="narrow">'+(k==='front'?'Home':'Family')+'</span>':v
let names,issuesNow,paperName
function prefs(){
  root.lang=lang()
  root.dataset.paper=edition.key
  root.dataset.format=skin
  root.dataset.mode=night?'dark':'light'
  $('meta[name="theme-color"]').content=night?'#191a1d':'#fcfbf7'
  format.value=skin
  $('#format-name').textContent=format.selectedOptions[0].textContent.split(' · ')[0]
  format.setAttribute('aria-label',t('Newspaper format','இதழ் வடிவம்'))
  pick.setAttribute('aria-label',t('Choose monthly edition','மாத இதழைத் தேர்ந்தெடுக்கவும்'))
  const mast=ta?edition.ta:edition.en
  paperName=mast.join(' ')
  $('#mast-a').textContent=mast[0];$('#mast-b').textContent=mast[1]
  $('#logo').setAttribute('aria-label',paperName+' · '+value(navItems.front))
  $('#footTitle').textContent=paperName
  $('#footTitle + span').textContent=value(edition.credit)
  $('#language').textContent=t('தமிழ்','English')
  $('#language').lang=t('ta','en')
  $('#mode').innerHTML=icon(night?'sun':'moon')
  $('#mode').setAttribute('aria-pressed',String(night))
  function label(el,v){el.title=v;el.setAttribute('aria-label',v)}
  label($('#mode'),night?t('Light mode','பகல் பயன்முறை'):t('Dark mode','இரவு பயன்முறை'))
  label($('[data-print]'),t('Print this page','அச்சிடுக'))
  $('.print-label').textContent=t('Print','அச்சிடுக')
  $('.motto').textContent=t('A family monthly','குடும்ப மாத இதழ்')
  $('.price').textContent=value(edition.price)
  $('.skip').textContent=t('Skip to the newspaper','நேராகச் செய்திகளுக்குச் செல்ல')
  $('.footlinks a:first-child').textContent=t('Past issues','பழைய இதழ்கள்')
  $('.footlinks a:nth-child(2)').textContent=value(navItems.family)
  $('[data-top]').textContent=t('Back to top','மேலே செல்ல')
  document.querySelectorAll('[data-share]').forEach(el=>{label(el,t('Share','பகிர்க'));el.querySelector('.share-label').textContent=t('Share','பகிர்க')})
  label($('[data-close]'),t('Close viewer','மூடுக'))
  label($('[data-share-close]'),t('Close share dialog','மூடுக'))
  label($('[data-step="-1"]'),t('Previous item','முந்தையது'))
  label($('[data-step="1"]'),t('Next item','அடுத்தது'))
  $('#light').setAttribute('aria-label',t('Photo and video viewer','படங்கள் மற்றும் காணொளிகள்'))
  $('#sharing h2').textContent=t('Share this page','பக்கத்தைப் பகிர்க')
  $('#sharing').setAttribute('aria-label',$('#sharing h2').textContent)
  $('#sharing p').textContent=t('Anyone with the link can view the newspaper.','இணைப்பு உள்ள அனைவரும் இதழைப் படிக்கலாம்.')
  $('#sharing label').textContent=t('Public link','பொது இணைப்பு')
  $('[data-copy]').textContent=t('Copy link','நகலெடு')
  names=Object.fromEntries(Object.entries(navItems).map(([k,v])=>[k,value(v)]))
  issuesNow=issues.map(i=>({...i,stories:i.stories.map(s=>ta?{...s,...tamil[s.id]}:s)}))
  pick.innerHTML=issuesNow.map(i=>'<option value="'+i.month+'">'+mon(i)+'</option>').join('')
}
function changeRead(){
  const before=scrollY
  savePref('lang',lang());savePref('style',skin)
  const url=new URL(location.href)
  url.searchParams.set('lang',lang());url.searchParams.set('style',skin)
  history.replaceState(history.state,'',url)
  prefs();basePage=null;render();window.scrollTo(0,before)
}
$('#mode').onclick=()=>{night=!night;savePref('mode',night?'dark':'light');prefs();pick.value=issue.month}
$('#language').onclick=()=>{ta=!ta;changeRead()}
format.onchange=()=>{skin=format.value;ta=['thanthi','malar','mani','karan'].includes(skin);changeRead()}
prefs()
const base=n=>'media/'+String(n).padStart(3,'0')
const photo=(n,alt='',small=true,high=false)=>'<img src="'+base(n)+(small?'-s':'')+'.webp" alt="'+esc(alt)+'" '+(high?'fetchpriority="high"':'loading="lazy"')+' decoding="async">'
const clock=n=>Math.floor(duration[n]/60)+':'+String(duration[n]%60).padStart(2,'0')
const timed=n=>'<span class="length">'+clock(n)+'</span>'
const symbol=n=>duration[n]?'<span class="play">'+icon('play')+'</span>'+timed(n):'<span class="expand">'+icon('zoom')+'</span>'
const count=(n,txt)=>n+' '+(ta?({photo:'படங்கள்',video:'காணொளிகள்','monthly edition':'மாத இதழ்கள்',story:'செய்திகள்'})[txt]:txt==='story'&&n!==1?'stories':txt+(n===1?'':'s'))
const tally=items=>[count(items.filter(n=>!duration[n]).length,'photo'),count(items.filter(n=>duration[n]).length,'video')].filter(s=>!s.startsWith('0 ')).join(' · ')
let issue,section,story,allItems,selection,focusBefore,basePage,shown,scrollCache={},closeGoBack=false
const light=$('#light')
const displayContent=$('#paper')
const href=(sec='',i=issue)=>'#'+i.month+(sec&&sec!=='front'?'/'+sec:'')
const hrefStory=(s,i=issue)=>href('story/'+s.id,i)
const coverLink=s=>'<a href="'+hrefStory(s)+'">'+esc(s.title)+'</a>'
const flag=s=>'<div class="flag">'+esc(s.section)+'</div>'
const filmCTA=s=>s.film!=null?'<button class="film-cta" data-open="'+s.film+'">'+icon('play')+' '+t('Watch video','காணொளி காண்க')+' <span>'+clock(s.film)+'</span></button>':''
const rule=(name,url='',link='')=>'<div class="rule"><h2>'+name+'</h2>'+(url?'<a href="'+url+'">'+link+'</a>':'')+'</div>'
const byline=()=>'<div class="byline">'+t('By the family desk','குடும்பச் செய்திப் பிரிவு')+' <span>'+stamp(issue)+'</span></div>'
const thumb=(s,n=s.cover,c='teaser',play=false,high=false)=>{
  const asMovie=play||!!duration[n],id=play?s.film:n
  const tag=asMovie?'button':'a'
  return '<'+tag+' class="art '+c+(s.pair!=null&&!play?' twin':'')+'" '+(asMovie?'data-open="'+id+'" aria-label="'+t('Play ','காண்க ')+esc(s.title)+'"':'href="'+hrefStory(s)+'" aria-label="'+esc(s.title)+'"')+'>'+photo(n,'',!high,high)+(s.pair!=null&&!play?photo(s.pair):'')+(asMovie?symbol(id):'')+'</'+tag+'>'
}
const leadPic=s=>'<figure><button class="art hero-pic" data-open="'+s.cover+'" aria-label="'+(duration[s.cover]?t('Play video','காணொளி காண்க'):t('Enlarge photograph','படத்தைப் பெரிதாக்கு'))+'">'+photo(s.cover,s.caption,false,true)+symbol(s.cover)+'</button><figcaption>'+esc(s.caption)+'</figcaption></figure>'
const featured=s=>'<article class="lead">'+flag(s)+'<h1>'+coverLink(s)+'</h1><p class="standfirst">'+esc(s.deck)+'</p><div class="lead-layout">'+leadPic(s)+'<div class="column">'+byline()+s.body.slice(0,2).map(p=>'<p>'+esc(p)+'</p>').join('')+'<div class="read-row"><a class="read" href="'+hrefStory(s)+'">'+t('Read full story','முழுச் செய்தி')+'</a>'+filmCTA(s)+'</div></div></div></article>'
const sideFilm=s=>'<article class="screen">'+rule(icon('movie')+' '+t('Home movies','வீட்டுக் காணொளிகள்')+'',href('videos'),t('All videos','அனைத்தும்'))+thumb(s,s.cover,'film-image',true,true)+'<h2>'+coverLink(s)+'</h2><p>'+esc(s.deck)+'</p></article>'
const teaser=s=>'<article class="short">'+thumb(s)+flag(s)+'<h2>'+coverLink(s)+'</h2><p>'+esc(s.deck)+'</p><a class="counts" href="'+hrefStory(s)+'">'+tally(s.items)+'</a></article>'
const miniArchive=()=>'<div class="other">'+issuesNow.filter(x=>x!==issue).slice(0,3).map(x=>'<a href="'+href('',x)+'">'+photo(x.stories[0].cover)+'<span><b>'+mon(x)+'</b>'+esc(x.stories[0].title)+'</span></a>').join('')+'</div>'
const tile=(s,n,index)=>{
  const label=duration[n]?t('Play video','காணொளி காண்க'):t('Open photo','படத்தைத் திற')
  return '<button class="art item" data-open="'+n+'" aria-label="'+label+' '+(index+1)+t(' from ',' · ')+esc(s.title)+'">'+photo(n)+symbol(n)+'</button>'
}
const grid=(s,items)=>'<div class="gallery">'+items.map((n,j)=>tile(s,n,j)).join('')+'</div>'
function front(){
  let [lead,movie,third,...rest]=issue.stories
  const hasSide=!!movie
  return '<section class="opening '+(hasSide?'':'lone')+'">'+featured(lead)+(hasSide?'<aside>'+(movie.film!=null?sideFilm(movie):teaser(movie))+(third?teaser(third):'')+'</aside>':'')+'</section>'+
    (rest.length?rule(t('More from '+monthOnly(issue),monthOnly(issue)+' செய்திகள்'),href('stories'),t('All stories','அனைத்துச் செய்திகள்'))+'<section class="storygrid">'+rest.map(teaser).join('')+'</section>':'')+
    rule(t('The family album','குடும்பப் புகைப்படங்கள்'),href('photos'),t('All photos','எல்லாப் படங்களும்'))+'<div class="strip">'+[...new Set(issue.stories.flatMap(s=>[s.pair,...s.items.slice(1)].filter(n=>n!=null&&!duration[n]).slice(0,1)).concat(allItems.filter(n=>!duration[n])))].slice(0,6).map((n,j)=>tile(findStory(n),n,j)).join('')+'</div>'+
    (issuesNow.length>1?rule(t('Past editions','முந்தைய இதழ்கள்'),href('archive'),t('View archives','இதழ்கள்'))+miniArchive():'')
}
const findStory=n=>issue.stories.find(s=>s.items.includes(n))
const pageTitle=(text,sub)=>'<div class="heading"><h1>'+esc(text)+'</h1><p>'+esc(sub)+'</p></div>'
const article=s=>'<article class="article"><div class="crumb"><a href="'+href()+'">'+mon(issue)+'</a> / <a href="'+href('stories')+'">'+names.stories+'</a></div>'+flag(s)+'<h1>'+esc(s.title)+'</h1><div class="standfirst">'+esc(s.deck)+'</div><div class="article-meta">'+byline()+filmCTA(s)+'</div><div class="article-body">'+leadPic(s)+'<div class="column">'+s.body.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div></div><div class="note"><b>'+t('From the editor’s desk','ஆசிரியர் குறிப்பு')+'</b><p>'+esc(s.note)+'</p></div>'+
   rule(t('In this story','செய்தியுடன் வந்தவை'))+'<div class="gh-info">'+tally(s.items)+'</div>'+grid(s,s.items)+'</article>'+(issue.stories.length>1?rule(t('Also in this issue','இந்த இதழில் மேலும்'),href(),t('Front page','முகப்பு'))+'<div class="storygrid">'+issue.stories.filter(t=>t!==s).slice(0,3).map(teaser).join('')+'</div>':'')
const archive=()=>pageTitle(t('The archives','பழைய இதழ்கள்'),count(issuesNow.length,'monthly edition'))+'<section class="past">'+issuesNow.map(i=>'<a href="'+href('',i)+'">'+photo(i.stories[0].cover,i.stories[0].caption,false)+'<div><div class="flag">'+volume(i)+(i.partial?' · '+stamp(i):'')+'</div><h2>'+mon(i)+'</h2><p>'+esc(i.stories[0].title)+'</p><div class="counts">'+count(i.stories.length,'story')+' · '+tally(i.stories.flatMap(s=>s.items))+'</div><span class="read">'+t('Read this edition','இதழைப் படிக்க')+'</span></div></a>').join('')+'</section>'
function gallery(video){
  const groups=issue.stories.map(s=>[s,s.items.filter(n=>!!duration[n]===video)]).filter(x=>x[1].length)
  return pageTitle(video?t('Home movies','வீட்டுக் காணொளிகள்'):t('Family photographs','குடும்பப் படங்கள்'),mon(issue)+' · '+count(selection.length,video?'video':'photo'))+(!groups.length?'<p class="empty">'+t('No films for this month. See the ','இந்த மாதம் காணொளிகள் இல்லை. ')+'<a class="read" href="'+href('photos')+'">'+t('photo album','படங்களைப் பார்க்க')+'</a></p>':'')+groups.map(([s,items])=>'<section class="album">'+rule('<a href="'+hrefStory(s)+'">'+esc(s.title)+'</a>',hrefStory(s),t('Read story','செய்தியைப் படிக்க'))+grid(s,items)+'</section>').join('')
}
function family(){
  return '<section class="family">'+pageTitle(value(navItems.family),paperName)+'<p class="intro">'+esc(value(edition.intro))+'</p>'+
    edition.members.map(([title,info,detail,n])=>'<article class="'+(n==null?'type-only':'')+'">'+(n==null?'':photo(n,value(title)))+'<div><h2>'+esc(value(title))+'</h2>'+(info?'<h3>'+esc(value(info))+'</h3>':'')+(detail?'<p>'+esc(value(detail))+'</p>':'')+'</div></article>').join('')+'</section>'
}
const routes={front,stories:()=>pageTitle(t('All stories','அனைத்துச் செய்திகள்'),mon(issue))+'<div class="storygrid">'+issue.stories.map(teaser).join('')+'</div>',videos:()=>gallery(true),photos:()=>gallery(false),story:()=>article(story),archive,family}
pick.addEventListener('change',()=>location.hash=href(['videos','photos','stories'].includes(section)?section:'',issuesNow.find(x=>x.month===pick.value)))
function render(){
  const parts=location.hash.slice(1).split('/')
  const oldBase=basePage
  issue=issuesNow.find(i=>i.month===parts[0])||issuesNow[0]
  section=Object.hasOwn(routes,parts[1])?parts[1]:['archive','family'].includes(parts[0])?parts[0]:'front'
  story=issue.stories.find(s=>s.id===parts[2])
  if(section==='story'&&!story)section='front'
  basePage=story&&section==='story'?hrefStory(story):href(section)
  allItems=issue.stories.flatMap(s=>s.items)
  selection=section==='story'?story.items:allItems.filter(n=>section==='videos'?duration[n]:section==='photos'?!duration[n]:true)
  const itm=parts.indexOf('moment')
  const id=itm!==-1&&/^\d+$/.test(parts[itm+1])?Number(parts[itm+1]):-1
  if(oldBase!==basePage){
    if(oldBase)scrollCache[oldBase]=window.scrollY
    pick.value=issue.month
    $('#date').textContent=mon(issue)
    $('#volume').textContent=volume(issue)
    $('#logo').href=href()
    $('#footTitle').href=href()
    $('#sections').innerHTML=Object.entries(names).map(([k,v])=>'<a href="'+href(k)+'" '+(k===(section==='story'?'stories':section)?'aria-current="page"':'')+'>'+sectionLabel(k,v)+'</a>').join('')
    document.title=(section==='story'?story.title:section==='front'?mon(issue):names[section])+' | '+paperName
    displayContent.innerHTML=routes[section]()
    if(oldBase)displayContent.focus({preventScroll:true})
    window.scrollTo(0,0)
  }
  if(selection.includes(id)) show(id)
  else if(light.open){
    light.close();$('#frame').replaceChildren();shown=null
    document.documentElement.classList.remove('locked')
    if(basePage===oldBase)focusBefore?.focus({preventScroll:true})
    closeGoBack=false
  }
}
function show(n){
  const i=selection.indexOf(n),s=findStory(n)
  const movie=!!duration[n]
  if(!light.open){
    focusBefore=document.activeElement
    document.documentElement.classList.add('locked')
    light.showModal()
  }
  shown=n
  $('.stage').classList.toggle('only',selection.length<2)
  $('#count').textContent=(movie?t('Video','காணொளி'):t('Photo','படம்'))+' · '+(i+1)+' / '+selection.length
  $('#frame').innerHTML=movie?'<video controls playsinline autoplay preload="metadata" poster="'+base(n)+'.webp" src="'+base(n)+'.mp4" aria-label="'+esc(s.title)+'">'+t('Your browser does not support video.','உங்கள் உலாவியில் காணொளியை இயக்க இயலவில்லை.')+'</video>':photo(n,n===s.cover?s.caption:s.title,false,true)
  $('#media-title').textContent=s.title
  $('#caption').textContent=n===s.cover?s.caption:movie?s.note:mon(issue)+' · '+s.section
  $('#related').innerHTML=section==='story'?'':'<a href="'+hrefStory(s)+'">'+t('Read story','செய்தியைப் படிக்க')+'</a>'
}
function step(dir){
  if(!light.open||selection.length<2)return
  const n=selection[(selection.indexOf(shown)+dir+selection.length)%selection.length]
  history.replaceState(history.state,'',basePage+'/moment/'+n);show(n)
}
function closeLight(){
  if(closeGoBack)history.back()
  else{history.replaceState(null,'',basePage);render()}
}
light.addEventListener('cancel',e=>{e.preventDefault();closeLight()})
light.addEventListener('click',e=>{if(e.target===$('#frame')||e.target===light)closeLight()})
document.addEventListener('keydown',e=>{
  if(!light.open||e.target.tagName==='VIDEO'||$('#sharing').open)return
  if(e.key==='ArrowLeft')step(-1)
  if(e.key==='ArrowRight')step(1)
})
let touchStart
$('#frame').addEventListener('touchstart',e=>{touchStart=e.touches.length===1?e.touches[0]:null},{passive:true})
$('#frame').addEventListener('touchend',e=>{if(!touchStart||e.target.tagName==='VIDEO')return
 const dx=touchStart.clientX-e.changedTouches[0].clientX,dy=touchStart.clientY-e.changedTouches[0].clientY
 if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.8)step(Math.sign(dx))
 touchStart=null
},{passive:true})
async function share(){
  const url=location.origin+location.pathname+'?lang='+lang()+'&style='+skin+(light.open?location.hash:basePage)
  if(navigator.share){
    try{await navigator.share({title:document.title,url});return}catch(e){if(e.name==='AbortError')return}
  }
  $('#linkbox').value=url; $('#copied').textContent=''
  $('#sharing').showModal()
}
document.addEventListener('click',async e=>{
  const b=e.target.closest('button,a')
  if(!b)return
  if(b.dataset.open!==undefined){
    closeGoBack=true
    history.pushState({viewer:true},'',basePage+'/moment/'+b.dataset.open)
    render()
  }else if(b.dataset.step)step(+b.dataset.step)
  else if(b.hasAttribute('data-close'))closeLight()
  else if(b.hasAttribute('data-print'))window.print()
  else if(b.hasAttribute('data-share'))share()
  else if(b.hasAttribute('data-top'))window.scrollTo(0,0)
  else if(b.hasAttribute('data-share-close'))$('#sharing').close()
  else if(b.hasAttribute('data-copy')){
    let input=$('#linkbox');input.select()
    try{await navigator.clipboard.writeText(input.value);$('#copied').textContent=t('Link copied.','இணைப்பு நகலெடுக்கப்பட்டது.')}
    catch{ $('#copied').textContent=t('The link is selected. Use Copy on your device.','இணைப்பு தேர்ந்தெடுக்கப்பட்டது. நகலெடுக்கவும்.') }
  }else if(b.hash===location.hash)window.scrollTo(0,0)
})
window.addEventListener('hashchange',render)
$('.skip').addEventListener('click',e=>{e.preventDefault();displayContent.focus();displayContent.scrollIntoView()})
render()


function fitMast(){
  const el=$('#logo')
  el.style.removeProperty('font-size')
  const available=el.clientWidth
  const width=el.lastElementChild.getBoundingClientRect().right-el.firstElementChild.getBoundingClientRect().left
  if(available&&width>available)el.style.fontSize=(parseFloat(getComputedStyle(el).fontSize)*(available-3)/width)+'px'
}
window.addEventListener('resize',fitMast)
document.fonts?.addEventListener('loadingdone',fitMast)
new MutationObserver(fitMast).observe(root,{attributes:true,attributeFilter:['data-format','lang']})
fitMast()
