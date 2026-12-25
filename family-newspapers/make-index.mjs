// Regenerate from checked-in, edited media. Never distribute unreferenced files.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {runInNewContext} from 'node:vm'
import {createHash} from 'node:crypto'
const issues=runInNewContext(fs.readFileSync('dist/issues.js','utf8')+';issues')
const dir='dist/media/'
const done=new Set(), media={}, known=new Set(), sections=new Set()
for (const issue of issues){
  if(sections.has(issue.month))throw new Error('Duplicate month '+issue.month)
  sections.add(issue.month)
  const ids=new Set()
  let clips=0, pics=0
  for(const s of issue.stories){
    if(ids.has(s.id)) throw new Error('Duplicate story '+s.id)
    ids.add(s.id)
    for(const n of [s.cover,s.pair,s.film].filter(x=>x!=null))if(!s.items.includes(n))throw new Error('Missing '+n+' from '+s.id)
    for(const n of s.items){
      if(done.has(n))throw new Error('Repeated media '+n)
      done.add(n)
      const base=String(n).padStart(3,'0'), clip=fs.existsSync(dir+base+'.mp4')
      for(const ext of clip?['.webp','-s.webp','.mp4']:['.webp','-s.webp']){
        if(!fs.existsSync(dir+base+ext))throw new Error('Missing '+base+ext)
        known.add(base+ext)
      }
      if(clip){
        const res=JSON.parse(execFileSync('ffprobe',['-loglevel','error','-show_entries','stream=codec_name,codec_type,width,height:format=duration','-of','json',dir+base+'.mp4']))
        const v=res.streams.find(s=>s.codec_type==='video')
        if(v?.codec_name!=='h264'||!Number(res.format.duration))throw new Error('Check '+n)
        clips++
        media[n]=Math.max(1,Math.round(res.format.duration))
      }else pics++
    }
    if(s.film&&!media[s.film])throw new Error('Not video '+s.film)
  }
  console.log(issue.month,issue.stories.length+' stories',pics+' photos',clips+' videos')
}
const unused=fs.readdirSync(dir).filter(x=>!known.has(x))
if(unused.length) throw new Error('Unreferenced files in gallery '+unused.join(' '))
console.log('All checked',known.size,'files',done.size,'unique items')
fs.writeFileSync('dist/media.js','const duration='+JSON.stringify(media)+';\n')
const hashes={}
for (const f of [...known].filter(f=>!f.includes('-s.')))hashes[f]=createHash('sha256').update(fs.readFileSync(dir+f)).digest('hex')
fs.writeFileSync('published-hashes.json',JSON.stringify(hashes,null,2)+'\n')
