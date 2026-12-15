// functions/src → functions/lib/index.js 하나로 묶기 (app/api/core.ts, lib/*.js, 표 구조 SQL 포함)
import {build} from 'esbuild'
await build({
 entryPoints:['src/index.ts'],bundle:true,platform:'node',target:'node22',format:'cjs',
 outfile:'lib/index.js',external:['firebase-admin','firebase-functions','sql.js'],
 loader:{'.sql':'text'},logLevel:'info'
})
