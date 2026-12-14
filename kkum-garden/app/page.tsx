'use client'
import {useEffect} from 'react'
export default function Home(){
 useEffect(()=>{
  if(document.querySelector('#game'))return
  const backup='/class.html'+location.search
  const link=document.querySelector<HTMLAnchorElement>('#backup')
  if(link)link.href=backup
  const s=document.createElement('script')
  s.id='game';s.src='/course39.js'
  s.onerror=()=>{if(link)link.textContent='연결을 확인하고 다시 열기'}
  document.body.appendChild(s)
 },[])
 return <main id="root"><div className="paper" style={{margin:'7vh auto',padding:24,maxWidth:380}}><h2>꿈뜰</h2><p>정원을 여는 중이에요.</p><a href="/teacher.html">선생님 · 수업용 QR 만들기</a><p><a id="backup" href="/class.html">정원 바로 열기</a></p></div></main>
}
