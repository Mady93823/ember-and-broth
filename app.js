'use strict'
const $ = (s, root = document) => root.querySelector(s),
  all = (s, root = document) => [...root.querySelectorAll(s)]
const params = new URLSearchParams(location.search),
  reel = params.get('reel') === '1'
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const auto = reel && !reduced
if (reel) document.documentElement.classList.add('reel')
// Paused effects are sampled explicitly, including when Chromium's clock is stepped.
const effects = new Set()
function animate(el, keys, seconds) {
  if (reduced || !el) return
  const effect = el.animate(keys, {
    duration: seconds * 1000,
    easing: 'ease-out',
  })
  effect.pause()
  effects.add({ effect, start: now(), seconds })
}
const D = restaurant,
  money = (n) => '₹' + n.toLocaleString('en-IN'),
  pad = (n) => String(n).padStart(2, '0')
const dish = (id) => D.dishes.find((d) => d.id === id)
const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)),
  wrap = (n, max) => ((n % max) + max) % max
const ease = (x) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
const set = (el, key, val) => el.style.setProperty('--' + key, val)
let seed = Number(params.get('seed') ?? 1729) >>> 0
const random = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
const now = () => performance.now() / 1000
const link = (href, text) => `<a href="${href}">${text}</a>`
const logo = link(
  '#top',
  `<img src="assets/mark.svg" width="42" height="42" alt="">${D.name}`,
)
const links = Object.entries(D.nav)
  .map(([id, title]) => link('#' + id, title))
  .join('')
$('header').innerHTML =
  `${logo}<nav id="nav">${links}</nav><div class="status">Open now · till ${D.hours.close}</div><a class="cta" href="#book">Reserve ↗</a><button id="hamburger" aria-expanded="false" aria-controls="nav" aria-label="Toggle navigation">☰</button>`
$('footer').innerHTML =
  `${logo}<nav aria-label="Footer">${links}</nav><p>By the harbour · open till late<br>${D.hours.service} · ${D.hours.open} – ${D.hours.close}</p><small>© 2026 NowayTech. <span>Ember &amp; Broth is a fictional restaurant: a website concept by NowayTech.</span></small>`
const toggleMenu = (open) => {
  $('#hamburger').setAttribute('aria-expanded', open)
  $('#nav').classList.toggle('open', open)
}
$('#hamburger').onclick = () =>
  toggleMenu(!$('#nav').classList.contains('open'))
$('header').addEventListener('click', (e) => {
  if (e.target.closest('a')) toggleMenu(false)
})
const { phone, instagram, web, message } = D.studio,
  wa = 'https://wa.me/' + phone.replace(/\D/g, '')
$('.social').innerHTML =
  link(wa, phone) +
  link('https://www.instagram.com/' + instagram + '/', '@' + instagram) +
  link('https://' + web, web)
$('.promo .cta').href = wa + '?text=' + encodeURIComponent(message)

// Images are shared across sections. Only swap a source once its successor is decoded.
const img = (id, alt = '', cls = '') =>
  `<img class="${cls}" draggable="false" data-img="${id}" alt="${alt}">`
const urls = new Map()
$('.promo').insertAdjacentHTML('afterbegin', img('late'))
function load(id, small = false) {
  const url = 'assets/img/' + id + (small ? '-sm' : '') + '.webp'
  if (!urls.has(url)) {
    const im = new Image()
    im.src = url
    urls.set(
      url,
      im.decode().then(() => url),
    )
  }
  return urls.get(url)
}
async function upgrade(im) {
  const id = im.dataset.img
  if (!reel) {
    const preview = await load(id, true)
    if (id !== im.dataset.img) return
    im.src = preview
  }
  const url = await load(id)
  if (id === im.dataset.img) {
    im.src = url
    if (reel) await im.decode()
  }
}
const media = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        media.unobserve(e.target)
        upgrade(e.target)
      }
    }),
  { rootMargin: '120px' },
)
function hydrate(el) {
  return Promise.all(
    all('img[data-img]', el).map((im) => {
      if (reel) return upgrade(im)
      if (im.classList.contains('bowl') || im.classList.contains('garnish'))
        return
      media.observe(im)
    }),
  )
}

// Cache only geometry that changes with the viewport.
let W,
  H,
  mobile,
  measurements = {},
  panelCenters = [],
  began = 0
function measure() {
  W = innerWidth
  H = innerHeight
  mobile = W <= 760
  lastPos = null
  lastProgress = -1
  const sky = $('.sky img'),
    id = mobile ? 'coast-phone' : 'coast'
  if (sky.dataset.img !== id) {
    sky.dataset.img = id
    upgrade(sky)
  }
  for (const el of all('section')) {
    const b = el.getBoundingClientRect()
    measurements[el.id] = {
      top: b.top + scrollY,
      height: b.height,
      span: b.height - ($('.pin', el)?.offsetHeight || H),
    }
  }
  const bands = $('.panels').getBoundingClientRect()
  panelCenters = panels.map(
    (_, i) => bands.top + scrollY + (bands.height * (i + 0.5)) / panels.length,
  )
  all('canvas').forEach((c) => {
    const width = Math.min(W, 850),
      height = Math.round((width * c.parentElement.offsetHeight) / W) || H
    if (c.width !== width || c.height !== height) {
      c.width = width
      c.height = height
    }
  })
}
function jump(id, index, last) {
  const rect = measurements[id]
  window.scrollTo({
    top: Math.round(rect.top + (rect.span * index) / last),
    behavior: reduced || reel ? 'instant' : 'smooth',
  })
}
function drag(el, start, move, end) {
  let p
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    p = { x: e.clientX, t: now(), last: e.clientX, speed: 0, id: e.pointerId }
    el.setPointerCapture(e.pointerId)
    start(e)
  })
  el.addEventListener('pointermove', (e) => {
    if (p?.id !== e.pointerId) return
    const t = now()
    p.speed = (e.clientX - p.last) / Math.max(0.016, t - p.t)
    p.t = t
    p.last = e.clientX
    move(e.clientX - p.x, e)
  })
  el.onpointerup = el.onpointercancel = (e) => {
    if (p?.id !== e.pointerId) return
    end(e.clientX - p.x, now() - p.t < 0.12 ? p.speed : 0, e)
    p = null
  }
}

// The selected dish sits on the visible arc of a much larger cropped table.
const wheel = $('#wheel'),
  items = D.signatures.map(dish)
$('.sky').innerHTML = img(innerWidth <= 760 ? 'coast-phone' : 'coast')
$('.hero .kicker').textContent = D.tagline
wheel.innerHTML =
  `<div class="disk">${img('table')}</div>` +
  items.map((d) => img(d.id, d.name, 'bowl')).join('') +
  D.garnish.map((id) => img(id, '', 'garnish')).join('') +
  '<div class="steam"></div>'
const bowls = all('.bowl'),
  garnishes = all('.garnish')
let pos = 0,
  target = 0,
  lastDish = -1,
  grab = null,
  tasteAt = -10,
  lastTurn = -1,
  lastPos = null
function turn(by) {
  target = Math.round(target) + by
  tasteAt = -10
}
$('.turn button').onclick = () => turn(-1)
$('.turn button:last-child').onclick = () => turn(1)
$('#taste').onclick = () => {
  tasteAt = now()
  lastPos = null
  garnishes.forEach((el) => {
    if (!el.src) upgrade(el)
  })
}
drag(
  wheel,
  () => {
    grab = pos
    tasteAt = -10
  },
  (x) => {
    pos = grab - x / (W * 0.24)
  },
  (x, v) => {
    target = Math.round(pos - clamp(v / W, -2, 2) * 0.65)
    grab = null
  },
)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggleMenu(false)
  if (
    scrollY > H * 0.55 ||
    !/^(ArrowLeft|ArrowRight)$/.test(e.key) ||
    e.target.matches('input,[role=slider]')
  )
    return
  e.preventDefault()
  turn(e.key === 'ArrowLeft' ? -1 : 1)
})
function spin(t, dt, age) {
  if (auto) {
    const n = Math.floor(age / 2.4)
    if (lastTurn !== n) {
      lastTurn = n
      target = n
      tasteAt = n % 2 ? t + 0.45 : -10
    }
  }
  if (grab === null)
    pos =
      reduced || Math.abs(target - pos) < 0.0002
        ? target
        : pos + (target - pos) * (1 - Math.exp(-11 * dt))
  const active = wrap(Math.round(pos), 8),
    d = items[active]
  if (lastDish !== active) {
    lastDish = active
    if (!reel) {
      for (const index of [active, wrap(active + 1, 8), wrap(active - 1, 8)])
        if (!bowls[index].src) upgrade(bowls[index])
    }
    $('h1').textContent = d.name
    set($('h1'), 'len', Math.max(d.name.length, 14))
    $('.tag').textContent = money(d.price)
    $('.desc').textContent = d.description
    $('.counter').innerHTML = `<b>${pad(active + 1)}</b><span></span>08`
  }
  const f = clamp((t - tasteAt) / 1.85)
  if (pos === lastPos && f === 1 && !wheel.classList.contains('tasting')) return
  lastPos = f > 0 && f < 1 ? null : pos
  const lift = reduced ? (f < 1 ? 1 : 0) : ease(f * 5) * ease((1 - f) * 4)
  wheel.classList.toggle('tasting', lift > 0.08)
  const size = Math.min(W * (mobile ? 0.75 : 0.34), H * (mobile ? 0.39 : 0.53)),
    radius = mobile ? W * 0.92 : Math.min(W * 0.43, H * 0.86)
  const center = H * (mobile ? 0.7 : 0.745) - lift * size * 0.32
  $('.disk img').style.transform = `rotate(${-pos * 45}deg)`
  bowls.forEach((el, i) => {
    const a = ((i - pos) * Math.PI) / 4,
      c = Math.cos(a),
      s = Math.sin(a),
      front = i === active
    const zoom =
      (0.67 + 0.33 * Math.pow(Math.max(0, c), 5)) *
      (1 + (front ? lift * 0.23 : 0))
    const x = Math.round(W / 2 + radius * s),
      y = Math.round(
        H * (mobile ? 0.7 : 0.745) +
          radius * (1 - c) * 0.74 -
          (front ? lift * size * 0.32 : 0),
      )
    el.style.width = size + 'px'
    el.style.zIndex = Math.round(10 + c * 6)
    el.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${zoom},${zoom * 0.91}) rotate(${s * 12}deg)`
  })
  garnishes.forEach((el, i) => {
    const a = (i * Math.PI) / 4 + (reduced ? 0 : ease(f) * Math.PI * 2)
    el.style.transform = `translate(${W / 2 + Math.cos(a) * size * 0.71 * lift}px,${center + Math.sin(a) * size * 0.65 * lift}px) translate(-50%,-50%) rotate(${a}rad) scale(${lift})`
  })
  set(wheel, 'steam', d.id === 'cheesecake' ? 0 : 1)
}

// A slot holds one distinct dish. More servings share the slot.
const cart = new Map()
let attached = false,
  autoAdds = 0
$('.wood').innerHTML =
  img('tray', 'Walnut serving tray') + '<div class="slots"></div>'
$('.tabbar').innerHTML = D.chapters
  .slice(0, 5)
  .map((c) => `<button>${c}</button>`)
  .join('')
function tab(i) {
  all('.tabbar button').forEach((b, j) =>
    b.setAttribute('aria-pressed', i === j),
  )
  $('.choices').innerHTML = D.dishes
    .filter((d) => d.chapter === i)
    .map(
      (d) =>
        `<button data-id="${d.id}">${img(d.id)}<span>${d.name}<small>${money(d.price)}</small></span><b>+</b></button>`,
    )
    .join('')
}
all('.tabbar button').forEach(
  (b, i) =>
    (b.onclick = () => {
      tab(i)
      hydrate($('.choices'))
    }),
)
tab(1)
$('.choices').onclick = (e) => {
  const b = e.target.closest('button')
  if (b) add(b.dataset.id)
}
function add(id) {
  if (!cart.has(id) && cart.size === 6) {
    $('#trayNote').textContent = 'Tray full. Remove a dish to make room.'
    return
  }
  cart.set(id, (cart.get(id) || 0) + 1)
  receipt(id)
}
$('#lines').onclick = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  const id = b.dataset.id,
    n = cart.get(id)
  n > 1 ? cart.set(id, n - 1) : cart.delete(id)
  receipt()
}
let orderSummary = ''
function receipt(latest) {
  const rows = [...cart],
    quantity = rows.reduce((a, [, n]) => a + n, 0),
    total = rows.reduce((a, [id, n]) => a + dish(id).price * n, 0)
  $('#trayNote').textContent = ''
  $('#lines').innerHTML =
    rows
      .map(
        ([id, n]) =>
          `<div class="${latest === id ? 'printing' : ''}"><button data-id="${id}" aria-label="Remove one ${dish(id).name}">−</button><span>${dish(id).name} ×${n}</span>${money(dish(id).price * n)}</div>`,
      )
      .join('') || '<p>Pick a dish to start your order.</p>'
  $('.total').innerHTML = `Total <strong>${money(total)}</strong>`
  $('#preorder').disabled = !rows.length
  $('.slots').innerHTML = rows
    .map(
      ([id, n]) =>
        `<div class="${latest === id ? 'served' : ''}">${img(id, dish(id).name)}${n > 1 ? '<b>×' + n + '</b>' : ''}</div>`,
    )
    .join('')
  hydrate($('.slots'))
  orderSummary = quantity
    ? `Pre-order · ${money(total)} · ${quantity} ${quantity === 1 ? 'item' : 'items'}`
    : ''
  if (latest) {
    animate(
      $('.served'),
      [
        { transform: 'translateY(-70%) scale(.65)', opacity: 0 },
        { transform: 'translateY(5%) scale(1.05)', offset: 0.72 },
        { transform: 'none', opacity: 1 },
      ],
      0.44,
    )
    animate(
      $('.printing'),
      [
        { clipPath: 'inset(0 0 100% 0)', transform: 'translateY(-15px)' },
        { clipPath: 'inset(0)', transform: 'none' },
      ],
      0.32,
    )
    animate(
      $('.receipt'),
      [{ clipPath: 'inset(0 0 25px)' }, { clipPath: 'inset(0)' }],
      0.34,
    )
  }
  if (attached) updatePass()
}
$('#preorder').onclick = () => {
  attached = true
  updatePass()
  location.hash = 'book'
}
receipt()

// The bar and the flip board use the same scroll coordinate system.
$('.arc').innerHTML = D.drinks
  .map(
    (d, i) =>
      `<article>${img(d.id, d.name)}<span>${pad(i + 1)} / ${money(d.price)}</span><h3>${d.name}</h3><p>${d.description}</p></article>`,
  )
  .join('')
$('.ribbon textPath').textContent = (
  D.drinks.map((d) => d.name).join(' ✳ ') + ' ✳ '
).repeat(4)
const cards = all('.arc article')
let barIndex = 0,
  lastProgress = -1,
  lean = 0
all('.meter button').forEach(
  (el, i) =>
    (el.onclick = () =>
      jump('drinks', clamp(barIndex + (i ? 1 : -1), 0, 7), 7)),
)
function drinks(t, dt, p) {
  const angle = p * 7
  if (!reduced) {
    $('.ribbon').style.transform =
      `translate3d(${-30 * Math.sin(t * 0.09)}%,0,0)`
    const word = D.moods[Math.floor(t / 2.6) % 3]
    if ($('#drinks em').textContent !== word) $('#drinks em').textContent = word
  }
  if (p === lastProgress && Math.abs(lean) < 0.01) return
  const velocity = lastProgress < 0 ? 0 : p - lastProgress
  lean = reduced ? 0 : clamp(lean * Math.exp(-9 * dt) + velocity * 100, -9, 9)
  lastProgress = p
  barIndex = Math.round(angle)
  $('.meter output').textContent = barIndex + 1 + ' / 8'
  set($('.meter output'), 'angle', (angle + 1) * 45 + 'deg')
  const width = mobile
    ? Math.min(W * 0.67, H * 0.355)
    : Math.min(W * 0.235, H * 0.423)
  cards.forEach((card, i) => {
    const d = i - angle,
      v = Math.abs(d)
    card.hidden = v > 3.25
    if (card.hidden) return
    card.style.zIndex = 10 - Math.round(v * 2)
    card.style.transform = `translate(-50%,-50%) translate3d(${d * width * 0.99}px,${Math.pow(v, 1.6) * width * 0.19}px,0) rotate(${d * 12 + lean}deg) scale(${1 - clamp(v / 3) * 0.36})`
  })
}
$('.heat').innerHTML = img('grill', 'Yakitori over the coals')
$('.rail').innerHTML = D.combos
  .map(
    ([id, name, tag, rating, old, price, info]) =>
      `<button class="ticket" aria-expanded="false">${img(id, name)}<small>${tag} <b>★ ${rating}</b></small><strong>${name}</strong><span>${money(price)} <del>${money(old)}</del> <b>Save ${money(old - price)}</b></span><p>${info}</p></button>`,
  )
  .join('')
const tickets = all('.ticket')
function disclose(nodes, el) {
  nodes.forEach((n) => {
    n.classList.toggle('active', n === el)
    n.setAttribute('aria-expanded', n === el)
  })
}
function interactive(nodes, select) {
  nodes.forEach((el) => {
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') select(el)
    })
    el.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') select(null)
    })
    el.onclick = (e) => {
      if (e.pointerType !== 'mouse')
        select(el.classList.contains('active') ? null : el)
    }
    el.onkeydown = (e) => {
      if (e.key === 'Escape') select(null)
    }
  })
}
interactive(tickets, (el) => disclose(tickets, el))
$('.tabs').innerHTML = D.chapters
  .map(
    (c, i) =>
      `<button aria-label="${c}">${pad(i + 1)} <span>${c}</span></button>`,
  )
  .join('')
$('.coils').innerHTML = '<i></i>'.repeat(18)
$('.sheets').innerHTML = D.chapters
  .map((c, i) => {
    const list = [...D.dishes, ...D.drinks].filter((d) => d.chapter === i)
    return `<article>${img(D.strips[i])}<h3>${c}<small>${pad(i + 1)} / 06</small></h3><ul>${list.map((d) => `<li><i role="img" class="${d.veg ? 'veg' : 'meat'}" aria-label="${d.veg ? 'Vegetarian' : 'Non-vegetarian'}"></i>${d.name}<span></span><b>${money(d.price)}</b></li>`).join('')}</ul><small class="legend"><i class="veg"></i> Veg <i class="meat"></i> Non-veg</small></article>`
  })
  .join('')
const sheets = all('.sheets article'),
  tabs = all('.tabs button')
tabs.forEach((b, i) => (b.onclick = () => jump('menu', i, 5)))
let lastPage = -1
function flip(p) {
  const page = p * 5
  if (page === lastPage) return
  lastPage = page
  const i = Math.floor(page),
    f = reduced ? +(page - i > 0.5) : ease((page - i - 0.13) / 0.74)
  const shown = i + (f >= 0.5 ? 1 : 0)
  sheets.forEach((el, j) => {
    const moving = i === j && f > 0 && f < 1,
      flat = shown === j || (j === i + 1 && f > 0 && f < 1)
    el.hidden = !flat && !moving
    el.setAttribute('aria-hidden', j !== shown)
    tabs[j].setAttribute('aria-pressed', j === shown)
    if (el.hidden) return
    el.style.zIndex = moving ? 2 : 1
    el.style.transform = moving
      ? `rotateX(${-f * 178}deg) skewX(${Math.sin(f * Math.PI) * 1.7}deg)`
      : 'none'
    set(el, 'fold', moving ? Math.sin(f * Math.PI) : 0)
    el.style.filter = moving
      ? ''
      : j === i + 1 && f < 0.5
        ? 'brightness(' + (0.74 + f * 0.52) + ')'
        : ''
  })
}
$('.panels').innerHTML = D.spaces
  .map(
    ([id, title], i) =>
      `<button class="panel" aria-label="${title}">${img(id)}<b>${pad(i + 1)}</b><span>${title}</span></button>`,
  )
  .join('')
let chosen = 0,
  lockY = -10000
const panels = all('.panel')
function expand(index) {
  chosen = index
  panels.forEach((el, i) => {
    el.classList.toggle('active', index === i)
    el.setAttribute('aria-pressed', index === i)
  })
}
expand(0)
panels.forEach((el, i) => {
  el.onpointerenter = (e) => {
    if (e.pointerType === 'mouse') expand(i)
  }
  el.onclick = () => {
    lockY = scrollY
    expand(i)
  }
  el.onfocus = () => expand(i)
})

const stations = $('#stations'),
  divider = $('.divider')
D.stations.forEach(([id, title, desc, label], i) => {
  stations.insertAdjacentHTML(
    'beforeend',
    `<div class="station s${i}">${img(id, title)}<canvas></canvas><div><strong>0${i + 1} ${title}</strong><p>${desc}</p></div><span>${label}</span></div>`,
  )
})
let split = 50,
  manual = false
function reveal(x) {
  split = clamp(x, 8, 92)
  set(stations, 'split', split + '%')
  divider.setAttribute('aria-valuenow', Math.round(split))
}
drag(
  stations,
  (e) => {
    manual = true
    reveal((e.clientX / W) * 100)
  },
  (_, e) => reveal((e.clientX / W) * 100),
  () => {},
)
divider.onkeydown = (e) => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
  e.preventDefault()
  manual = true
  reveal(
    e.key === 'Home'
      ? 8
      : e.key === 'End'
        ? 92
        : split + (e.key === 'ArrowRight' ? 4 : -4),
  )
}
$('.stack').innerHTML = D.offers
  .map(
    ([id, title, deal, time], i) =>
      `<article><div><small>Ember &amp; Broth · 0${i + 1} / 03</small><h3>${title}</h3><b>${deal}</b><p>${time}</p></div>${img(id, title)}<span>EB — 002${i + 1}</span></article>`,
  )
  .join('')
const stubs = all('.stack article')
let offer = 0,
  tearStart = 0,
  tearing = false,
  swipe = 0,
  direction = 1,
  autoTear = 0
function tear(sign = 1) {
  if (!tearing) {
    tearing = true
    tearStart = now()
    direction = sign
  }
}
$('#tear').onclick = () => tear()
drag(
  $('.stack'),
  () => {},
  (x) => {
    if (!tearing) swipe = x
  },
  (x) => {
    if (Math.abs(x) > 42) tear(Math.sign(x))
    else {
      swipe = 0
      coupons(now())
    }
  },
)
function coupons(t) {
  let f = tearing ? (reduced ? 1 : clamp((t - tearStart) / 0.55)) : 0
  if (f === 1) {
    offer = (offer + 1) % 3
    tearing = false
    swipe = 0
    f = 0
  }
  stubs.forEach((el, i) => {
    const level = wrap(i - offer, 3),
      offset = level ? 0 : swipe + direction * W * f * f
    el.style.zIndex = 3 - level
    el.setAttribute('aria-hidden', level !== 0)
    el.style.transform = `translate(${offset}px,${level * 9 + f * f * 100}px) rotate(${level * 2.2 + (offset / W) * 26}deg) scale(${1 - level * 0.027})`
    el.style.opacity = level ? 1 : 1 - f
  })
}
coupons(0)
$('.strand').innerHTML = '<i></i>'.repeat(22)
$('.photos').innerHTML = D.nights
  .map(
    ([id, title, time, event]) =>
      `<button class="polaroid" aria-expanded="false">${img(id, title)}<strong>${title}</strong><div><small>When</small> ${time}<small>What’s on</small>${event}</div></button>`,
  )
  .join('')
const nights = all('.polaroid')
let paused = reduced,
  activeNight = null,
  run = 0,
  lastNight,
  lastRun,
  lastWidth
function unclip(el) {
  activeNight = el
  disclose(nights, el)
  if (el)
    animate(
      el,
      [
        { translate: '0 -20px', scale: 0.92 },
        { translate: '0 6px', scale: 1, offset: 0.7 },
        { translate: '0 0' },
      ],
      0.42,
    )
}
interactive(nights, unclip)
nights.forEach((el) => {
  el.onfocus = () => {
    if (el.matches(':focus-visible')) unclip(el)
  }
})
$('#pause').onclick = () => {
  if (activeNight) {
    unclip(null)
    paused = false
  } else paused = !paused
  $('#pause').textContent = paused ? 'Play' : 'Pause'
}
if (reduced) $('#pause').textContent = 'Play'
function drift(age, dt) {
  const gap = mobile ? W * 0.67 : Math.min(W * 0.225, 340)
  if (auto) {
    const chosen =
      age % 4 >= 2 ? nights[wrap(Math.round(run), nights.length)] : null
    if (activeNight !== chosen) unclip(chosen)
  }
  if (!activeNight && !paused) run += dt * 0.19
  if (lastNight === activeNight && lastRun === run && lastWidth === W) return
  lastNight = activeNight
  lastRun = run
  lastWidth = W
  nights.forEach((el, i) => {
    const d = wrap(i - run + 3, 6) - 3,
      active = el === activeNight
    el.dataset.center = Math.round(d) === 0 ? '1' : '0'
    const x = active
      ? clamp(d * gap, -W * 0.5 + gap * 0.56, W * 0.5 - gap * 0.56)
      : d * gap
    const swing = reduced ? 0 : Math.sin(age * 1.5 + i * 9) * 3
    el.style.transform = `translateX(calc(-50% + ${x}px)) translateY(${active ? 20 : Math.cos(i) * 7}px) rotate(${active ? 0 : swing + Math.cos(i) * 3}deg) scale(${active ? 1.11 : 1})`
  })
}

// Dates follow the visitor's calendar. The animation clock is independent.
const form = $('form'),
  [guest, phoneInput] = all('input', form),
  pass = $('.pass')
const days = Array.from({ length: 10 }, (_, i) => {
  const date = new Date()
  date.setDate(date.getDate() + i)
  const format = (opt) => date.toLocaleDateString('en-GB', opt)
  return {
    closed: date.getDay() === D.hours.closed,
    day: format({ weekday: 'short' }),
    date: format({ day: 'numeric', month: 'short' }),
  }
})
$('.dates').innerHTML = days
  .map(
    (d) =>
      `<button type="button" ${d.closed ? 'disabled title="Closed Monday"' : ''}><small>${d.day}</small>${d.date}</button>`,
  )
  .join('')
$('.times').innerHTML = D.slots
  .map((s) => `<button type="button">${s}</button>`)
  .join('')
$('.zones').innerHTML = D.zones
  .map(([id, s]) => `<button type="button">${img(id)}${s}</button>`)
  .join('')
for (const el of [$('.cover'), $('.seat')])
  el.insertAdjacentHTML('afterbegin', img('harbour'))
let day = -1,
  slot = -1,
  zone = -1,
  count = 2,
  booked = false,
  bookingStage = 0
function updatePass(stamp = false) {
  booked = stamp
  $('.validation').textContent = stamp
    ? 'Reserved for this demo · Nothing was sent.'
    : 'Concept only · No booking will be sent.'
  pass.innerHTML = `<div><b>Ember &amp; Broth</b><small>EB · 018</small></div>
 <div class="details"><span>Arrival<strong>${days[day]?.date || '—'} · ${D.slots[slot] || '—'}</strong></span><span>Guests<strong>${pad(count)}</strong></span><span>Seat<strong>${D.zones[zone]?.[1] || '—'}</strong></span><span>Name<strong class="passName"></strong></span></div>
 <div class="code"><small>${attached && orderSummary ? orderSummary : 'Harbour dining pass'}</small><i></i></div>
 ${stamp ? '<strong class="stamp">Reserved</strong>' : ''}`
  if (stamp)
    animate(
      $('.stamp'),
      [
        { transform: 'scale(2.7)', opacity: 0 },
        { transform: 'scale(.88)', opacity: 1, offset: 0.8 },
        { transform: 'none' },
      ],
      0.34,
    )
  $('.passName').textContent = guest.value.trim() || '—'
  $('.guests output').textContent = count
  all('.guests button').forEach(
    (b, i) => (b.disabled = i ? count === 12 : count === 1),
  )
}
function pick(key, index) {
  if (key === 'dates') day = index
  if (key === 'times') slot = index
  if (key === 'zones') {
    zone = index
    for (const im of all('.seat img,.cover img')) {
      im.dataset.img = D.zones[index][0]
      upgrade(im)
    }
  }
  all('.' + key + ' button').forEach((b, i) =>
    b.setAttribute('aria-pressed', index === i),
  )
  updatePass()
}
for (const key of ['dates', 'times', 'zones'])
  all('.' + key + ' button').forEach((b, i) => (b.onclick = () => pick(key, i)))
all('.guests button').forEach(
  (b, i) =>
    (b.onclick = () => {
      count = clamp(count + (i ? 1 : -1), 1, 12)
      updatePass()
    }),
)
form.oninput = () => {
  guest.setCustomValidity('')
  phoneInput.setCustomValidity('')
  updatePass()
}
form.onsubmit = (e) => {
  e.preventDefault()
  const missing =
    day < 0 ? 'date' : slot < 0 ? 'time' : zone < 0 ? 'seat' : null
  if (missing) {
    $('.validation').textContent = 'Choose a ' + missing + ' to continue.'
    $(
      '.' + (missing === 'seat' ? 'zones' : missing + 's') + ' button:enabled',
    ).focus()
    return
  }
  if (guest.value.trim().length < 2)
    guest.setCustomValidity('Please enter your name.')
  if (!/^\d{7,15}$/.test(phoneInput.value.replace(/\D/g, '')))
    phoneInput.setCustomValidity('Enter a phone number with 7 to 15 digits.')
  if (form.reportValidity()) updatePass(true)
}
updatePass()
function bookDemo(age) {
  const n = Math.min(6, Math.floor(age / 0.8))
  while (bookingStage < n) {
    bookingStage++
    if (bookingStage === 1)
      pick(
        'dates',
        days.findIndex((d) => !d.closed),
      )
    if (bookingStage === 2) pick('times', 3)
    if (bookingStage === 3) pick('zones', 1)
    if (bookingStage === 4) {
      count = 4
      updatePass()
    }
    if (bookingStage === 5) {
      guest.value = 'Guest'
      phoneInput.value = '0000000000'
      attached = true
      updatePass()
    }
    if (bookingStage === 6) form.requestSubmit()
  }
}

// Draw the glow once, then reuse the texture for every spark.
const glow = document.createElement('canvas')
glow.width = glow.height = 64
const paint = glow.getContext('2d'),
  gradient = paint.createRadialGradient(32, 32, 0, 32, 32, 32)
gradient.addColorStop(0, '#fff6b8')
gradient.addColorStop(0.15, '#ff8735')
gradient.addColorStop(0.45, '#ff4f1166')
gradient.addColorStop(1, '#ff6a0000')
paint.fillStyle = gradient
paint.fillRect(0, 0, 64, 64)
const sparks = Array.from({ length: 65 }, () => [
  random(),
  random(),
  random(),
  random(),
])
const flames = sparks.slice(0, 22)
function embers(canvas, t, intro = false) {
  const c = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height
  c.clearRect(0, 0, w, h)
  if (intro) {
    const size = (0.01 + ease(t / 0.7) * 0.22) * w
    c.globalAlpha = 1 - ease((t - 0.55) / 0.5)
    c.drawImage(glow, (w - size) / 2, (h - size) / 2, size, size)
  }
  if (canvas.closest('.s0')) {
    // Stretch the same glow into small tongues of fire at the grate.
    for (const [a, b, d, e] of flames) {
      const f = wrap(b + t * (0.7 + d), 1)
      c.globalAlpha = 0.28 * Math.sin(f * Math.PI)
      c.drawImage(
        glow,
        w * (a * 0.64 - 0.04) + Math.sin(e * 40 + t * 5) * 9,
        h * (0.65 - 0.24 * f),
        w * 0.05,
        h * (0.35 - 0.14 * f),
      )
    }
  }
  for (const [a, b, d, e] of sparks) {
    const f = intro
      ? clamp((t - 0.2 - b * 0.9) * (0.65 + d))
      : wrap(b + t * (0.11 + 0.13 * d), 1)
    const x = intro
      ? w / 2 + (a - 0.5) * f * w * 0.46
      : w * a + Math.sin(t + e * 10) * 23
    const y = intro ? h / 2 - f * h * 0.48 : h * (1 - f)
    const size = ((4 + e * 13) * w) / W
    c.globalAlpha = Math.sin(Math.PI * f) * 0.9
    c.drawImage(glow, x, y, size, size * 1.45)
  }
  c.globalAlpha = 1
}
const intro = $('#intro')
let showIntro = !reel && !reduced && !location.hash
function skip() {
  intro.hidden = true
  showIntro = false
}
if (showIntro) {
  intro.hidden = false
  document.addEventListener('keydown', skip, { once: true })
  document.addEventListener('pointerdown', skip, { once: true })
}
const wisps = `<svg viewBox="0 0 300 400" aria-hidden="true">${[0, 1, 2].map((i) => `<path d="M${90 + i * 55} 410q-80 -120 0 -190t-10 -240"/>`).join('')}</svg>`
for (const el of [$('.steam'), $('.title'), $('.s1')])
  el.insertAdjacentHTML('beforeend', wisps)
function steam(scope, t) {
  const svg = $('svg', scope)
  svg.style.translate = `${14 * Math.sin(t * 1.3)}px ${25 * Math.cos(t * 0.93)}px`
  svg.style.opacity = 0.26 + 0.12 * Math.sin(t * 1.1)
}
const clocks = {},
  prevVisible = {}
let previous,
  prevY = -1,
  currentTicket = null
function frame() {
  const time = now(),
    dt = previous === undefined ? 0 : time - previous
  const y = scrollY,
    moved = prevY !== y
  previous = time
  prevY = y
  for (const motion of effects) {
    const elapsed = time - motion.start
    motion.effect.currentTime = 1000 * elapsed
    if (elapsed >= motion.seconds) {
      motion.effect.cancel()
      effects.delete(motion)
    }
  }
  if (showIntro) {
    const elapsed = time - began
    embers($('#intro canvas'), elapsed, true)
    set(intro, 'trace', 1 - ease((elapsed - 0.24) / 1.35))
    set(intro, 'fade', ease((elapsed - 1.65) / 0.55))
    if (elapsed >= 2.2) skip()
  }
  for (const [id, { top, height, span }] of Object.entries(measurements)) {
    const visible = Math.min(y + H, top + height) - Math.max(y, top)
    if (visible <= 0) {
      prevVisible[id] = false
      continue
    }
    if (
      !moved &&
      !prevVisible[id] &&
      visible <= H * 0.38 &&
      (id === 'stations' || id === 'kitchen')
    )
      continue
    const elapsed = prevVisible[id] ? dt : 0
    const age = (clocks[id] = (clocks[id] || 0) + elapsed)
    prevVisible[id] = visible > H * 0.38
    const p = clamp((y - top) / Math.max(1, span))
    const t = reduced ? 0 : age
    switch (id) {
      case 'top':
        spin(time, dt, t)
        if (!reduced) {
          steam($('.steam'), t)
          steam($('.title'), t)
        }
        break
      case 'tray':
        if (auto)
          while (autoAdds < Math.min(5, Math.floor(t / 1.2)))
            add(D.signatures[autoAdds++])
        break
      case 'drinks':
        drinks(t, dt, p)
        break
      case 'kitchen':
        if (reduced) break
        embers($('#kitchen canvas'), t)
        set($('.heat'), 'shimmer', 0.15 + 0.13 * Math.sin(t * 4))
        $('.heat').style.transform =
          `scale(${1.04 - 0.04 * Math.cos(0.35 * t)})`
        if (auto) {
          const active = t % 4 < 2 ? null : tickets[Math.floor(t / 4) % 4]
          if (active !== currentTicket) {
            currentTicket = active
            disclose(tickets, active)
          }
        }
        tickets.forEach((el, i) =>
          set(el, 'tilt', Math.sin(t * 1.7 + i * 3) * 2.7 + 'deg'),
        )
        break
      case 'menu':
        flip(p)
        break
      case 'inside':
        if (mobile && moved && Math.abs(y - lockY) > H * 0.33) {
          const distances = panelCenters.map((c) => Math.abs(y + H * 0.5 - c))
          const nearest = distances.indexOf(Math.min(...distances))
          if (nearest !== chosen) expand(nearest)
        }
        break
      case 'stations':
        if (!manual && !reduced) reveal(50 + 22 * Math.sin(t * 0.82))
        if (!reduced) {
          embers($('.s0 canvas'), t)
          steam($('.s1'), t)
          set(stations, 'travel', Math.sin(t * 0.45) * 6 + 'vw')
        }
        break
      case 'offers':
        if (auto && Math.floor(age / 2.5) > autoTear) {
          autoTear++
          tear()
        }
        if (tearing || swipe) coupons(time)
        break
      case 'nights':
        drift(t, elapsed)
        break
      case 'book':
        if (auto) bookDemo(age)
        break
    }
  }
  requestAnimationFrame(frame)
}
async function boot() {
  const fonts = Promise.all([
    document.fonts.load('900 50px Tall'),
    document.fonts.load('800 36px Wide'),
    document.fonts.load('700 32px Ink'),
    document.fonts.load('500 16px Inter'),
    document.fonts.ready,
  ])
  const allImages = hydrate(document)
  if (reel)
    await Promise.all([
      allImages,
      fonts,
      load('coast'),
      load('coast-phone'),
      ...D.dishes.map((d) => load(d.id)),
      ...all('img[src]').map((im) => im.decode()),
    ])
  measure()
  window.addEventListener('resize', measure)
  const resize = new ResizeObserver(measure)
  for (const s of all('section')) resize.observe(s)
  fonts.then(measure)
  began = now()
  frame()
  window.__siteReady = true
}
boot()
