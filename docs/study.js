/* Two fixed examples. Erasing the foil stays inside this page. */
(() => {
  'use strict'
  const byId = id => document.getElementById(id)
  const sheet = byId('sketch')
  const sides = [byId('first'), byId('second')]
  const buttons = [byId('show-a'), byId('show-b')]
  const prize = byId('win')
  const toggle = byId('reveal')
  const status = byId('announce')
  const foil = byId('foil')
  const g = foil.getContext('2d', {willReadFrequently:true})
  if (!g) return
  const W = foil.width, H = foil.height
  const korean = document.documentElement.lang === 'ko'
  const neutral = window.matchMedia('(forced-colors: active)')
  let won = false, active = null, before = null, scratched = false
  function cover() {
    /* Give the silvery backing a fine paper grain and staggered engraved arcs. */
    const base = g.createLinearGradient(0,0,W,H)
    for (const [a,c] of [[0,'#a9b9c8'],[.2,'#e8eee9'],[.39,'#b6c9d2'],[.58,'#edf1ec'],[.83,'#bacad4'],[1,'#dbe4eb']]) base.addColorStop(a,c)
    g.fillStyle=base
    g.fillRect(0,0,W,H)
    const pixels=g.getImageData(0,0,W,H), data=pixels.data
    let seed=717
    for (let i=0;i<data.length;i+=4) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const grain=(seed>>>24)*.205-26
      data[i]+=grain;data[i+1]+=grain;data[i+2]+=grain
    }
    g.putImageData(pixels,0,0)
    g.lineWidth=1.6
    g.strokeStyle='rgba(55,78,110,.18)'
    for(let row=-2;row<15;row++){
      g.beginPath()
      for(let x=-34+(row%2)*31;x<W+50;x+=62) {
        g.moveTo(x-31,row*22+18)
        g.quadraticCurveTo(x,row*22-22,x+31,row*22+18)
      }
      g.stroke()
    }
    g.fillStyle='#14243b'
    g.textAlign='center';g.textBaseline='middle'
    g.font='600 '+(korean?35:39)+'px -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", system-ui, sans-serif'
    g.fillText(foil.dataset.text,W/2,H/2+1,W*.8)
    g.lineWidth=3.5;g.strokeStyle='#344b62'
    const line=Math.min(280,g.measureText(foil.dataset.text).width/2+47)
    for(const x of [W/2-line,W/2+line]) {
      g.beginPath();g.moveTo(x-6,H/2+12);g.lineTo(x+6,H/2-12)
      g.moveTo(x+3,H/2+12);g.lineTo(x+15,H/2-12);g.stroke()
    }
  }
  function finish() {
    if(won) return
    won=true; active=null; before=null
    sides[1].classList.add('revealed')
    prize.removeAttribute('aria-hidden')
    toggle.textContent=toggle.dataset.flip
    toggle.setAttribute('aria-expanded','true')
    status.textContent=status.dataset.win
  }
  function reset(announce=true) {
    if(neutral.matches){finish();return}
    active=null;before=null;scratched=false;won=false
    cover()
    sides[1].classList.remove('scratching','revealed')
    prize.setAttribute('aria-hidden','true')
    toggle.textContent=toggle.dataset.open
    toggle.setAttribute('aria-expanded','false')
    status.textContent=announce?status.dataset.reset:''
  }
  function show(index) {
    active=null;before=null
    for(let i=0;i<2;i++) {
      buttons[i].setAttribute('aria-pressed',String(i===index))
      sides[i].hidden=i!==index
      sides[i].classList.toggle('changed',i===index)
    }
    status.textContent=sides[index].querySelector('h2').textContent
  }
  function draw(event) {
    if(active!==event.pointerId||won) return
    const b=foil.getBoundingClientRect()
    const current=[(event.clientX-b.left)*W/b.width,(event.clientY-b.top)*H/b.height]
    if(!before) before=current
    sides[1].classList.add('scratching')
    g.save()
    g.globalCompositeOperation='destination-out'
    g.lineCap='round'; g.lineWidth=89
    g.beginPath(); g.moveTo(...before); g.lineTo(...current); g.stroke()
    g.beginPath(); g.arc(...current,44.5,0,2*Math.PI);g.fill()
    g.restore()
    before=current
  }
  function checkCoverage() {
    if(won) return
    const a=g.getImageData(0,0,W,H).data
    let count=0, removed=0
    for(let y=5;y<H;y+=10) for(let x=5;x<W;x+=10){
      count++
      if (a[(y*W+x)*4+3]<110) removed++
    }
    if(removed/count>=.37) finish()
  }
  let pending=false
  function requestCheck(){
    if(pending) return
    pending=true
    requestAnimationFrame(()=>{pending=false;checkCoverage()})
  }
  foil.addEventListener('pointerdown',e=>{
    if(active!==null||won||!e.isPrimary||e.button!==0) return
    try { foil.setPointerCapture(e.pointerId) } catch { /* Keep tracking on the foil. */ }
    active=e.pointerId
    before=null
    draw(e)
  })
  foil.addEventListener('pointermove',e=>{
    if(e.pointerId!==active) return
    scratched=true
    draw(e)
    requestCheck()
  })
  function lift(e){
    if(active!==e.pointerId) return
    active=null;before=null
    checkCoverage()
    if(!won&&!scratched)status.textContent=korean?'손가락으로 문지르거나 바로 열기를 눌러 주세요.':'Drag across the foil or use Reveal.'
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])foil.addEventListener(type,lift)
  toggle.addEventListener('click',()=>won?reset():finish())
  buttons.forEach((button,i)=>{
    button.addEventListener('click',()=>show(i))
    button.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return
      e.preventDefault()
      const n=e.key==='Home'?0:e.key==='End'?1:1-i
      buttons[n].focus()
      show(n)
    })
  })
  function contrast(){
    if(neutral.matches){finish();toggle.hidden=true}
    else{reset(false);toggle.hidden=false}
  }
  neutral.addEventListener?.('change',contrast)
  contrast()
  sides[0].hidden=true
  sheet.classList.add('live')
  sheet.querySelector('.switch').hidden=false
  foil.hidden=false
})()
