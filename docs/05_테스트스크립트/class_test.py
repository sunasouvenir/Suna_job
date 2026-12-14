import asyncio, sys
from playwright.async_api import async_playwright
ROOM=open('/tmp/room.txt').read().strip()
T='11111111-1111-4111-8111-111111111111'
B='http://127.0.0.1:8787'
async def ctx(b,key):
    c=await b.new_context(viewport={'width':600,'height':900})
    await c.add_init_script(f"localStorage.gardenID='{key}'")
    return c
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
        # 1) teacher device opens the plain student link
        c=await ctx(b,T); pg=await c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(f'{B}/class.html?r={ROOM}'); await pg.wait_for_timeout(4000)
        print('teacher-on-student-link modal:', (await pg.evaluate("document.querySelector('.modal')?.innerText||''"))[:120].replace('\n',' / '))
        await pg.screenshot(path='/home/claude/shots/c1.png')
        # 2) teacher screen; open desk; mark one answer excluded; reload; check still excluded
        await pg.goto(f'{B}/class.html?r={ROOM}&show=1'); await pg.wait_for_timeout(4000)
        await pg.click('.modal button:has-text("수업 진행")'); await pg.wait_for_timeout(2500)
        await pg.click('button:has-text("발표 제외")'); await pg.wait_for_timeout(500)
        print('after exclude:', await pg.evaluate("[...document.querySelectorAll('#desk article button')].map(b=>b.textContent).join(' | ')"))
        await pg.reload(); await pg.wait_for_timeout(4000)
        await pg.click('.modal button:has-text("수업 진행")'); await pg.wait_for_timeout(2500)
        print('after reload:', await pg.evaluate("[...document.querySelectorAll('#desk article button')].map(b=>b.textContent).join(' | ')"))
        await pg.screenshot(path='/home/claude/shots/c2.png')
        print('teacher errors:', errs)
        # 3) a new student device adds &show=1 -> must NOT get teacher tools
        c2=await ctx(b,'44444444-4444-4444-8444-444444444444'); s=await c2.new_page(); e2=[]
        s.on('pageerror',lambda e:e2.append(str(e)))
        await s.goto(f'{B}/class.html?r={ROOM}&show=1'); await s.wait_for_timeout(4000)
        print('student with show=1 has 수업 진행 button:', await s.evaluate("[...document.querySelectorAll('button')].some(b=>b.textContent.includes('수업 진행'))"))
        print('student with show=1 sees teacher link on loading?:', await s.evaluate("!!document.getElementById('teacherLink')"))
        await s.screenshot(path='/home/claude/shots/c3.png')
        # 4) student submits Q1 through UI
        await s.goto(f'{B}/class.html?r={ROOM}'); await s.wait_for_timeout(4000)
        if await s.query_selector('.dewIntro button'): await s.click('.dewIntro button')
        await s.fill('#nickField','구름별'); await s.dispatch_event('#nickField','input')
        await s.fill('#entry','나는 노래할 때 시간 가는 줄 몰라요.'); await s.dispatch_event('#entry','input')
        await s.fill('#because','그때 친구들이 박수를 쳐 줘서 마음이 설렜어요.'); await s.dispatch_event('#because','input')
        await s.wait_for_timeout(300)
        await s.click('button:has-text("제출하기")'); await s.wait_for_timeout(2500)
        print('student after submit:', (await s.evaluate("document.querySelector('#root')?.innerText||''"))[:200].replace('\n',' / '))
        await s.screenshot(path='/home/claude/shots/c4.png')
        print('student errors:', e2)
        await b.close()
asyncio.run(main())
