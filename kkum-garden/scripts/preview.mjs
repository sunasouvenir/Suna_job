// 브라우저만으로 돌아가는 미리보기 만들기 → preview-dist/
// 실행: node scripts/classroom.mjs && node scripts/preview.mjs   (functions/ 에서 npm ci 가 먼저 필요)
import {readFileSync as read,writeFileSync as write,mkdirSync,copyFileSync,rmSync} from 'node:fs'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url+'/../../functions/')
const {build}=require('esbuild')
const out='preview-dist/'
rmSync(out,{recursive:true,force:true});mkdirSync(out)
const swap=(s,pairs)=>pairs.reduce((s,[a,b])=>{if(!s.includes(a))throw Error('미리보기 바꾸기 실패: '+a);return s.split(a).join(b)},s)
// 1) 화면 코드: 주소(?r=)·파일 경로를 미리보기용으로
write(out+'course39.js',swap(read('public/course39.js','utf8'),[
 ['new URLSearchParams(location.search)','new URLSearchParams(KK.search)'],
 ["location.href='?r='+r.id+'&show=1'","KK.go('?r='+r.id+'&show=1')"],
 [`"location.href='/teacher.html'"`,`"KK.go('')"`],
 ["qr.src='/qr.js'","qr.src='qr.js'"],
 ['<img src="/plan','<img src="plan'],
 ['href="/class?rehearse=1"','href="#"'],
 ['url(/forest.png)','url(forest.png)']
]))
// 2) 첫 화면 HTML
let html=read('public/class.html','utf8')
html=swap(html,[
 ['<title>꿈뜰 | 우리 반 꿈마을</title>','<title>꿈뜰 미리보기</title><meta name="claude:search" content="중학교 진로 수업용 웹앱 꿈뜰의 미리보기예요. 다섯 가지 질문에 답하며 물방울을 모으고 3D 꿈 정원을 꾸며 반 마을을 만들어요. 아래 미리보기 단추로 선생님과 학생 기기를 번갈아 볼 수 있어요. 수업 도구, 정원 꾸미기 게임이라고도 불러요."><link rel="stylesheet" href="bar.css">'],
 ['<script src="/course39.js"></script>','<script src="sql-asm.js"></script><script src="preview.js"></script><script src="course39.js"></script>'],
 ['if(/[?&][rg]=/.test(location.search))','if(0)'],
 ['href="/teacher.html"','href="#" hidden']
])
html=html.split('url(/').join('url(').split("url('/").join("url('")
write(out+'index.html',html)
// 3) 가짜 서버(브라우저용 core.ts)
await build({entryPoints:['preview/entry.ts'],bundle:true,format:'iife',platform:'browser',target:'es2022',outfile:out+'preview.js',loader:{'.sql':'text'},logLevel:'warning'})
copyFileSync('functions/node_modules/sql.js/dist/sql-asm.js',out+'sql-asm.js')
copyFileSync('preview/bar.css',out+'bar.css')
for(const f of ['qr.js','forest.png','items.png','more.png','sprites.png','mist.svg','favicon.svg','plan0.png','plan1.png','plan2.png'])copyFileSync('public/'+f,out+f)
console.log('미리보기 완성 →',out)
