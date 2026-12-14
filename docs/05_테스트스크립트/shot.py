import sys, asyncio, json
from playwright.async_api import async_playwright

# usage: shot.py out_prefix  (runs a scripted flow on demo class page)
async def main():
    out = sys.argv[1]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':600,'height':900})
        logs=[]
        pg.on('console', lambda m: logs.append(m.type+': '+m.text))
        pg.on('pageerror', lambda e: logs.append('PAGEERROR: '+str(e)))
        await pg.goto('http://127.0.0.1:8765/class.html')
        await pg.wait_for_timeout(3500)
        await pg.screenshot(path=out+'_1.png')
        async def fill(sel, txt):
            await pg.fill(sel, txt)
            await pg.dispatch_event(sel, 'input')
        steps = json.loads(sys.argv[2]) if len(sys.argv)>2 else []
        n=2
        for s in steps:
            k=s[0]
            if k=='fill': await fill(s[1], s[2])
            elif k=='click': await pg.click(s[1], timeout=4000)
            elif k=='wait': await pg.wait_for_timeout(s[1])
            elif k=='eval': logs.append('EVAL: '+str(await pg.evaluate(s[1])))
            elif k=='shot':
                await pg.screenshot(path=f'{out}_{n}.png'); n+=1
        print('\n'.join(l for l in logs if 'error' in l.lower() or 'EVAL' in l)[:4000])
        await b.close()
asyncio.run(main())
