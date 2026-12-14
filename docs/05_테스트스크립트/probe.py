import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg=await b.new_page(viewport={'width':600,'height':900})
        await pg.goto('http://127.0.0.1:8765/class.html');await pg.wait_for_timeout(2500)
        r=await pg.evaluate("""()=>{const d=document.createElement('div');d.className='story paper';d.innerHTML='<details open class="examplesOnly"><div class="dreams"><article>a</article><article>b</article><article>c</article></div></details>';document.body.append(d);
        return [...d.querySelectorAll('article')].map(e=>{const c=getComputedStyle(e);return [c.marginLeft,c.marginRight,c.transform,c.width,c.justifySelf,c.maxWidth,c.animation.slice(0,60)]})}""")
        print(r)
        await b.close()
asyncio.run(main())
