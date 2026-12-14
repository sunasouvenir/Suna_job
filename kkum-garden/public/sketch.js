// Ink-and-watercolour scenery, kept separate from the touch targets.
function storySky(){
 const stars=Array.from({length:64},(_,i)=>'<i style="left:'+(i*47%101)+'%;top:'+(i*67%97)+'%;font-size:'+(i%5===1?18:9)+'px;animation-delay:-'+i*.3+'s">✦</i>').join('')
 return `<div class="storybook" aria-hidden="true">
 <svg width="0" height="0"><defs>
 <filter id="paperGrain"><feTurbulence type="fractalNoise" baseFrequency=".64" numOctaves="3" stitchTiles="stitch"/></filter>
 <linearGradient id="milk" x2="0" y2="1"><stop stop-color="#fffef4"/><stop offset=".76" stop-color="#fff"/><stop offset="1" stop-color="#d3e3fb"/></linearGradient>
 <g id="puffArt" fill="url(#milk)" stroke="#607f9b" stroke-width="1.6" stroke-linecap="round">
 <path d="M4 94Q20 88 39 88Q40 58 70 62C73 32 90 22 113 31C140 -12 203 -6 215 49Q244 38 252 68Q278 62 281 84L316 92Q158 96 4 94Z"/>
 <path d="M69 62q12 -2 15 5M112 32q7 3 9 15M216 48l-2 10M8 99l82 -2m144 1 45 1" fill="none" opacity=".65"/></g>
 <g id="inkStar"><path d="M30 3Q34 17 38 22L57 21 42 34 48 55 30 42 12 54 18 33 3 20 24 22Z" fill="#ffe692" stroke="#635944" stroke-linejoin="round" stroke-width="1.65"/><path d="M25 24L30 10 31 24 51 23 36 28 32 37 29 28 11 23Z" fill="#fff8cf"/></g>
 </defs></svg>
 ${stars}
 <svg class="cloudSketch leftCloud" viewBox="0 0 330 180"><use href="#puffArt"/><use href="#puffArt" transform="translate(133 99) scale(.51)"/></svg>
 <svg class="cloudSketch rightCloud" viewBox="0 0 330 210"><use href="#puffArt" transform="translate(10 75)"/><use href="#puffArt" transform="scale(.58)"/></svg>
 <svg class="grain" width="100%" height="100%"><rect width="100%" height="100%" filter="url(#paperGrain)"/></svg>
 </div>`
}
const paperFlight='<div class="letterPlane" aria-hidden="true"><i></i><i></i><i></i><i></i></div><b aria-hidden="true">✦</b><b aria-hidden="true">✧</b><b aria-hidden="true">✦</b>'
