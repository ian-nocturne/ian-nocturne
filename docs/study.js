(() => {
  const sheet = document.querySelector('#sheet')
  const turn = document.querySelector('#turn')
  const thought = document.querySelector('#thought')
  const lamp = document.querySelector('#lamp')
  const portrait = document.querySelector('#cameo')
  const ridge = sheet?.querySelector('svg')
  if (!turn || !sheet || !thought || !lamp || !portrait || !ridge) return

  function light(on) {
    sheet.classList.toggle('lit', on)
    lamp.setAttribute('aria-pressed', String(on))
    lamp.querySelector('span').textContent = on ? lamp.dataset.light : lamp.dataset.dark
    portrait.setAttribute('aria-hidden', String(!on))
    ridge.setAttribute('aria-hidden', String(on))
    thought.textContent = on ? thought.dataset.light :
      sheet.classList.contains('turned') ? thought.dataset.turned : thought.dataset.rest
  }

  function rotate() {
    const turned = sheet.classList.toggle('turned')
    turn.setAttribute('aria-pressed', String(turned))
    turn.querySelector('span').textContent = turned ? turn.dataset.turned : turn.dataset.rest
    lamp.hidden = !turned || !portrait.naturalWidth
    light(false)
  }

  function toggleLight() {
    light(!sheet.classList.contains('lit'))
  }

  turn.addEventListener('click', rotate)
  lamp.addEventListener('click', toggleLight)
  sheet.addEventListener('click', () => {
    if (!sheet.classList.contains('turned') || lamp.hidden) rotate()
    else toggleLight()
  })
  portrait.addEventListener('load', () => {
    if (sheet.classList.contains('turned')) lamp.hidden = false
  })
  portrait.hidden = false
  light(false)
  turn.hidden = false
  document.documentElement.classList.add('ready')
  const other = document.querySelector('.language')
  if (other) {
    const base = other.getAttribute('href')
    const rememberPage = () => {
      const hash = ['#sketch', '#work'].includes(location.hash) ? location.hash : ''
      other.setAttribute('href', base + hash)
    }
    rememberPage()
    window.addEventListener('hashchange', rememberPage)
  }
})()
