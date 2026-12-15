import {readFileSync as read,writeFileSync as write} from 'node:fs'
const src=p=>read(p,'utf8')
const lib=['growth','interests'].map(n=>src('lib/'+n+'.js').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
const code=['three','cpu','ballot','world','design','badges','lesson','dew','classroom','together','atlas','festival','sketch','premiere','rail','walk','game'].map(n=>src('public/'+n+'.js')).join('\n;\n')
write('public/course39.js','(()=>{'+lib+'\nObject.assign(window,{gardenInterests,counts,assess,unkind,laughing,framesList:frames,levels,prizes,dewCosts})})();\n'+code)
write('public/class.html','<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>꿈뜰 | 우리 반 꿈마을</title><style>'+src('app/globals.css')+'</style><body><main id="root"><div class="paper" style="margin:7vh auto;padding:24px;max-width:380px"><h2>꿈뜰</h2><p>정원을 여는 중이에요.</p><a id="teacherLink" href="/teacher.html" style="color:#426451;font-weight:bold">선생님 · 수업용 QR 만들기</a><p><a href="" style="color:#6b7f5a">다시 불러오기</a></p></div></main><script>if(/[?&][rg]=/.test(location.search))document.getElementById("teacherLink").remove()</script><script src="/course39.js"></script></body></html>')
write('public/index.html',src('public/class.html'))
write('public/simulation.html',src('public/class.html').replace('<script src="/course39.js">','<script src="/practice25.js?v=39"></script><script src="/course39.js">').replace('꿈뜰 | 우리 반 꿈마을','꿈뜰 | 25명 모의 수업'))
