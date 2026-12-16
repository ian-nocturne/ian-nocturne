(() => {
  const sheet = document.querySelector('#sheet')
  const turn = document.querySelector('#turn')
  const thought = document.querySelector('#thought')
  if (!turn || !sheet || !thought) return
  function rotate() {
    const turned = sheet.classList.toggle('turned')
    const copy = turned ? 'turned' : 'rest'
    turn.setAttribute('aria-pressed', String(turned))
    turn.querySelector('span').textContent = turn.dataset[copy]
    thought.textContent = thought.dataset[copy]
  }
  turn.addEventListener('click', rotate)
  sheet.addEventListener('click', rotate)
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
