import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const read = (name,variable=name) => runInNewContext(readFileSync('dist/'+name+'.js','utf8')+';'+variable)
const issues=read('issues'), tamil=read('tamil'), duration=read('media','duration'), edition=read('edition')
const seen = new Set()
assert(edition.en.length === 2 && edition.ta.length === 2)
assert(issues.length > 0)
for(const [j,issue] of issues.entries()){
  assert(/^\d{4}-(0[1-9]|1[0-2])$/.test(issue.month))
  if(j)assert(issues[j-1].month>issue.month)
  assert(issue.stories.length)
  for(const s of issue.stories){
    assert(/^[a-z0-9-]+$/.test(s.id) && !seen.has(s.id),s.id)
    seen.add(s.id)
    for (const item of [s,tamil[s.id]]) {
      assert(item,'Missing translation '+s.id)
      for(const field of ['section','title','deck','caption','note'])assert(item[field]?.trim(),field+' in '+s.id)
      assert(item.body.length && item.body.every(x=>x.trim().length))
    }
    assert(s.items.includes(s.cover))
    if(s.film!=null)assert(duration[s.film] && s.items.includes(s.film))
  }
}
for(const k of Object.keys(tamil))assert(seen.has(k),'Orphan translation '+k)
console.log(seen.size+' bilingual stories checked across '+issues.length+' monthly editions.')
