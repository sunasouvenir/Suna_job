import {env} from 'cloudflare:workers'
import {handle} from './core'
// Cloudflare용 입구. 실제 처리는 core.ts (Firebase 함수도 같은 core.ts를 씀)
export async function POST(req:Request){
 if(!req.headers.get('content-type')?.includes('application/json'))return Response.json({error:'잘못된 요청'},{status:400})
 return handle(await req.json(),{db:env.DB!,store:env.BUCKET})
}
