const um = (seletor, dentro = document) => dentro.querySelector(seletor)
const todos = (seletor, dentro = document) => [...dentro.querySelectorAll(seletor)]
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches

/* Lojas: com endereço em lojas.js, o botão vira link de compra; sem endereço, avisa que está em desenvolvimento */
const NOMES = { android: 'Android', ios: 'iOS', steam: 'Steam' }
todos('[data-preco]').forEach(e => e.textContent = LOJAS.preco)
if (Object.keys(NOMES).some(id => LOJAS[id])) um('[data-chamada]').textContent = 'Comprar'
todos('[data-loja]').forEach(botao => {
  const id = botao.dataset.loja
  if (LOJAS[id]) {
    botao.href = LOJAS[id]
    um('small', botao).textContent = 'Comprar agora'
  } else botao.onclick = e => {
    e.preventDefault()
    um('#aviso-nome').textContent = NOMES[id]
    um('#aviso-loja').showModal()
  }
})

/* Trailer */
const trailer = um('#trailer'), tocar = um('#tocar')
trailer.controls = false
tocar.onclick = () => trailer.play()
trailer.onplay = () => { tocar.hidden = true; trailer.controls = true }
trailer.onended = () => { trailer.controls = false; tocar.hidden = false; trailer.load() }

/* Carrosséis */
const aoVer = new IntersectionObserver(vistos => vistos.forEach(({ target, isIntersecting }) => {
  if (isIntersecting && !semMovimento) target.play().catch(() => {})
  else target.pause()
}), { threshold: .4 })

const ampliada = um('#ampliada')
function ampliar(arquivo, titulo) {
  const img = um('img', ampliada)
  img.src = `imagens/${arquivo}-1600.webp`
  img.alt = titulo
  um('p', ampliada).textContent = titulo
  ampliada.showModal()
}

todos('[data-carrossel]').forEach(area => {
  const varios = area.dataset.modo === 'varios'
  area.setAttribute('role', 'region')
  area.setAttribute('aria-roledescription', 'carrossel')
  if (semMovimento) todos('video', area).forEach(v => v.controls = true)
  area.insertAdjacentHTML('beforeend', `<div class="comandos"><button type="button" class="volta" aria-label="Anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button>
  <div class="andamento" aria-hidden="true"><i></i></div><span class="conta" aria-live="polite"></span>
  <button type="button" class="segue" aria-label="Próxima"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button></div>`)

  const trilho = um('.trilho', area), figuras = [...trilho.children]
  const conta = um('.conta', area), barra = um('.andamento i', area)
  const centro = f => f.offsetLeft + f.offsetWidth / 2
  let atual = 0, alvo = null, parou, tentativas = 0
  // O navegador às vezes cancela a animação quando uma foto termina de carregar: insiste até chegar no alvo.
  const aguardar = () => {
    clearTimeout(parou)
    parou = setTimeout(() => {
      conferir()
      if (alvo !== null && alvo !== atual && !varios && tentativas++ < 4) ir(alvo)
      else { alvo = null; tentativas = 0 }
    }, 160)
  }
  const soltar = () => { alvo = null; tentativas = 0 }
  const ir = n => {
    alvo = (n + figuras.length) % figuras.length
    const f = figuras[alvo]
    trilho.scrollTo({ left: varios ? f.offsetLeft - figuras[0].offsetLeft : centro(f) - trilho.clientWidth / 2, behavior: semMovimento ? 'auto' : 'smooth' })
    aguardar()
  }
  const noFim = () => trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 4
  const conferir = () => {
    const passo = figuras[1].offsetLeft - figuras[0].offsetLeft
    atual = Math.min(figuras.length - 1, Math.round(trilho.scrollLeft / passo))
    if (noFim() && !varios) atual = figuras.length - 1
    const andado = varios ? (trilho.scrollLeft + trilho.clientWidth) / trilho.scrollWidth : (atual + 1) / figuras.length
    barra.style.transform = `scaleX(${Math.min(1, andado)})`
    const texto = varios ? `${figuras.length} bichos` : `${atual + 1} de ${figuras.length}`
    if (conta.textContent !== texto) conta.textContent = texto
    figuras.forEach((f, i) => f.classList.toggle('atual', varios || i === atual))
  }
  let espera
  trilho.addEventListener('scroll', () => {
    cancelAnimationFrame(espera)
    espera = requestAnimationFrame(conferir)
    aguardar()
  }, { passive: true })
  new ResizeObserver(conferir).observe(trilho)
  trilho.addEventListener('touchstart', soltar, { passive: true })
  trilho.addEventListener('wheel', soltar, { passive: true })
  um('.volta', area).onclick = () => ir((alvo ?? atual) - 1)
  um('.segue', area).onclick = () => ir(varios && noFim() ? 0 : (alvo ?? atual) + 1)
  trilho.onkeydown = e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    ir((alvo ?? atual) + (e.key === 'ArrowRight' ? 1 : -1))
  }
  trilho.onclick = e => {
    const figura = e.target.closest('figure'), n = figuras.indexOf(figura), abrir = e.target.closest('.abrir')
    if (n < 0) return
    if (!varios && n !== atual) ir(n)
    else if (abrir) ampliar(abrir.dataset.foto, um('b', figura).textContent)
  }
  todos('video', area).forEach(v => aoVer.observe(v))
})
todos('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close() }))

/* Base que cresce */
const etapa = um('#etapa'), fotosDaObra = todos('.obra-fotos img')
const mostrarEtapa = () => {
  const n = +etapa.value
  fotosDaObra.forEach((f, i) => { f.classList.toggle('vista', i <= n); f.ariaHidden = i !== n })
  um('#nome-etapa').textContent = fotosDaObra[n].alt
  etapa.setAttribute('aria-valuetext', fotosDaObra[n].alt)
}
etapa.oninput = mostrarEtapa
mostrarEtapa()
