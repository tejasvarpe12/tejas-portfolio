// Mobile menu
const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('.site-nav');

function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Close' : 'Menu';
}

menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

// Highlight the section being read
const navLinks = [...nav.querySelectorAll('a')];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const link = navLinks.find((a) => a.hash === `#${entry.target.id}`);
    if (!link) return;
    if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}, { rootMargin: '-45% 0px -55% 0px' });
document.querySelectorAll('main section[id]').forEach((section) => sectionObserver.observe(section));

// Contact form: opens the visitor's email app with the message filled in
document.getElementById('contact-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  const subject = encodeURIComponent(`Portfolio message from ${data.get('name')}`);
  const body = encodeURIComponent(`${data.get('message')}\n\n${data.get('name')}`);
  window.location.href = `mailto:tejasvarpe12@gmail.com?subject=${subject}&body=${body}`;
  document.getElementById('form-note').textContent =
    'Your email app should be open. If nothing happened, write to tejasvarpe12@gmail.com.';
});

document.getElementById('year').textContent = new Date().getFullYear();

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Runs a frame loop only while the element is on screen
function animateWhileVisible(element, frame) {
  let id = 0;
  const loop = (time) => { frame(time); id = requestAnimationFrame(loop); };
  new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(id);
    if (entry.isIntersecting) id = requestAnimationFrame(loop);
  }).observe(element);
}

// Hero: a field of dots that lights up around the pointer
{
  const hero = document.querySelector('.hero');
  const canvas = document.getElementById('dots');
  const ctx = canvas.getContext('2d');
  const photo = document.querySelector('.hero-photo img');
  const light = { x: 0, y: 0 };
  let target = null;
  let width = 0;
  let height = 0;

  // Every dot bobs gently; those near the pointer grow and move aside
  function draw(time) {
    const goal = target || {
      // With no pointer, the glow drifts around the portrait
      x: innerWidth > 760 ? width * (0.75 + 0.2 * Math.sin(time / 2600)) : width * (0.5 + 0.45 * Math.sin(time / 2600)),
      y: height * (innerWidth > 760 ? 0.45 + 0.35 * Math.cos(time / 3400) : 0.2 + 0.14 * Math.cos(time / 3400)),
    };
    light.x += (goal.x - light.x) * 0.08;
    light.y += (goal.y - light.y) * 0.08;
    ctx.clearRect(0, 0, width, height);
    for (let y = 14; y < height; y += 28) {
      for (let x = 14; x < width; x += 28) {
        const dx = x - light.x;
        const dy = y - light.y;
        const floatX = Math.sin(time / 1700 + y * 0.021) * 4;
        const floatY = Math.cos(time / 1400 + x * 0.017) * 5;
        const distance = Math.hypot(dx, dy) || 1;
        const glow = Math.max(0, 1 - distance / 220);
        const push = glow * 12;
        ctx.fillStyle = `rgba(176, 200, 214, ${0.2 + glow * 0.55})`;
        ctx.beginPath();
        ctx.arc(x + floatX + (dx / distance) * push, y + floatY + (dy / distance) * push, 1.6 + glow * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(0);
  }).observe(canvas);

  if (!calm) {
    animateWhileVisible(canvas, draw);
    if (finePointer) {
      photo.style.scale = '1.03';
      photo.style.transition = 'translate 0.4s ease-out';
      hero.addEventListener('pointermove', (event) => {
        const box = canvas.getBoundingClientRect();
        target = { x: event.clientX - box.left, y: event.clientY - box.top };
        const across = event.clientX / innerWidth - 0.5;
        const down = event.clientY / innerHeight - 0.5;
        photo.style.translate = `${across * -16}px ${Math.max(0, 5 - down * 10)}px`;
      });
      hero.addEventListener('pointerleave', () => {
        target = null;
        photo.style.translate = '0 0';
      });
    }
  }
}

// Key figures count up once
if (!calm) {
  const countObserver = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
      countObserver.unobserve(target);
      const end = Number(target.dataset.count);
      const start = performance.now();
      const step = (now) => {
        const t = Math.max(0, Math.min(1, (now - start) / 1100));
        target.textContent = Math.round(end * (1 - (1 - t) ** 3));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach((el) => countObserver.observe(el));
}

// Project cards lean toward the pointer
if (finePointer && !calm) {
  document.querySelectorAll('.project').forEach((card) => {
    const lean = card.classList.contains('featured') ? 3 : 8;
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--ry', `${((event.clientX - box.left) / box.width - 0.5) * lean}deg`);
      card.style.setProperty('--rx', `${(0.5 - (event.clientY - box.top) / box.height) * lean}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  });
}

// Live project preview
{
  const dialog = document.getElementById('preview');
  const frame = document.getElementById('preview-frame');
  const stage = dialog.querySelector('.preview-stage');
  const sizes = [...dialog.querySelectorAll('[data-size]')];

  document.querySelectorAll('.preview-button').forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', () => {
      document.getElementById('preview-title').textContent = button.dataset.name;
      document.getElementById('preview-link').href = button.dataset.preview;
      stage.classList.remove('loaded');
      frame.src = button.dataset.preview;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    });
  });
  frame.addEventListener('load', () => { if (dialog.open) stage.classList.add('loaded'); });
  sizes.forEach((button) => button.addEventListener('click', () => {
    stage.classList.toggle('phone', button.dataset.size === 'phone');
    sizes.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  }));
  document.getElementById('preview-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    frame.removeAttribute('src');
    document.body.style.overflow = '';
  });
}

// QKart and QTrip run on free servers that sleep, so wake them as the visitor nears the projects
{
  const wake = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    wake.disconnect();
    [
      'https://varpe1996-me-qkart-frontend-v2.onrender.com/api/v1/products',
      'https://tejas-qtrip-dynamic.onrender.com/cities',
    ].forEach((url) => fetch(url, { mode: 'no-cors' }).catch(() => {}));
  }, { rootMargin: '400px' });
  wake.observe(document.getElementById('work'));
}

// Career bar: each block is as wide as the time spent in the job
{
  const bar = document.querySelector('.career-bar');
  const jobs = [...document.querySelectorAll('.job')].reverse();
  const monthNumber = (text) => {
    const [year, month] = text.split('-').map(Number);
    return year * 12 + month;
  };
  const today = new Date();
  const thisMonth = today.getFullYear() * 12 + today.getMonth() + 1;

  const tabs = jobs.map((job) => {
    const { company, from, to } = job.dataset;
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `tab-${job.id}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', job.id);
    tab.style.setProperty('--months', Math.max(1, (to ? monthNumber(to) : thisMonth) - monthNumber(from)));
    const name = document.createElement('strong');
    name.textContent = company;
    const years = document.createElement('span');
    years.textContent = `${from.slice(0, 4)} to ${to ? to.slice(0, 4) : 'now'}`;
    tab.append(name, years);
    job.setAttribute('role', 'tabpanel');
    job.setAttribute('aria-labelledby', tab.id);
    bar.append(tab);
    return tab;
  });

  function openJob(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      jobs[i].classList.toggle('open', i === index);
    });
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => openJob(i));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = (i + step + tabs.length) % tabs.length;
      openJob(next);
      tabs[next].focus();
    });
  });
  bar.hidden = false;
  document.querySelector('.jobs').classList.add('tabbed');
  openJob(tabs.length - 1);
}

// Skills: discs that fall, collide and can be thrown
{
  const pit = document.getElementById('pit');
  const info = document.getElementById('skill-info');
  const filters = document.querySelector('.filters');
  const shake = document.getElementById('shake');
  const discs = [...pit.querySelectorAll('.ball')].map((el) => ({ el, x: 0, y: 0, px: 0, py: 0, r: 0 }));
  let held = null;
  let dragged = false;
  let width = 0;
  let height = 0;

  info.hidden = false;
  filters.hidden = false;
  if (calm) {
    shake.hidden = true;
    info.textContent = "Select a skill to see where I've used it.";
  }

  function select(disc) {
    discs.forEach(({ el }) => el.setAttribute('aria-pressed', String(el === disc.el)));
    const name = disc.el.textContent.trim();
    const { used } = disc.el.dataset;
    info.textContent = used
      ? `${name}: ${used}`
      : `${name}: part of my wider toolkit.`;
  }

  // Pixels per step upward, plus a little sideways scatter
  const kick = (disc, power) => {
    disc.px = disc.x + (Math.random() - 0.5) * power;
    disc.py = disc.y + power * (0.5 + Math.random() * 0.5);
  };

  filters.querySelectorAll('[data-filter]').forEach((button) => button.addEventListener('click', () => {
    filters.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    discs.forEach((disc) => {
      const match = button.dataset.filter === 'all' || disc.el.dataset.group === button.dataset.filter;
      disc.el.classList.toggle('dim', !match);
      if (match) kick(disc, 12);
    });
  }));
  shake.addEventListener('click', () => discs.forEach((disc) => kick(disc, 24)));

  discs.forEach((disc) => {
    disc.el.setAttribute('aria-pressed', 'false');
    disc.el.addEventListener('click', () => {
      if (!dragged) select(disc);
      dragged = false;
    });
  });

  if (!calm) {
    pit.classList.add('live');

    const measure = () => {
      width = pit.clientWidth;
      height = pit.clientHeight;
      discs.forEach((disc) => { disc.r = disc.el.offsetWidth / 2; });
    };
    measure();
    discs.forEach((disc, i) => {
      disc.x = disc.px = disc.r + Math.random() * Math.max(1, width - disc.r * 2);
      disc.y = disc.py = -disc.r - i * 45;
    });
    new ResizeObserver(measure).observe(pit);

    const step = () => {
      discs.forEach((disc) => {
        if (held && held.disc === disc) {
          disc.px = disc.x;
          disc.py = disc.y;
          disc.x += (held.x - disc.x) * 0.35;
          disc.y += (held.y - disc.y) * 0.35;
          return;
        }
        const vx = Math.max(-30, Math.min(30, (disc.x - disc.px) * 0.985));
        const vy = Math.max(-30, Math.min(30, (disc.y - disc.py) * 0.985));
        disc.px = disc.x;
        disc.py = disc.y;
        disc.x += vx;
        disc.y += vy + 0.45;
      });
      for (let pass = 0; pass < 5; pass += 1) {
        for (let i = 0; i < discs.length; i += 1) {
          const a = discs[i];
          for (let j = i + 1; j < discs.length; j += 1) {
            const b = discs[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const reach = a.r + b.r + 2;
            const distance = Math.hypot(dx, dy) || 0.01;
            if (distance < reach) {
              const shift = ((reach - distance) / distance) * 0.5;
              a.x -= dx * shift;
              a.y -= dy * shift;
              b.x += dx * shift;
              b.y += dy * shift;
            }
          }
          // A small random nudge off the walls stops discs balancing in a column
          if (a.x < a.r) a.x = a.r + Math.random() * 0.6;
          if (a.x > width - a.r) a.x = width - a.r - Math.random() * 0.6;
          if (a.y > height - a.r) {
            a.y = height - a.r;
            a.px += (a.x - a.px) * 0.08; // floor friction
          }
        }
      }
    };

    let last = 0;
    let owed = 0;
    animateWhileVisible(pit, (time) => {
      owed = Math.min(owed + time - last, 50);
      last = time;
      while (owed >= 1000 / 60) {
        step();
        owed -= 1000 / 60;
      }
      discs.forEach((disc) => {
        disc.el.style.transform = `translate(${disc.x - disc.r}px, ${disc.y - disc.r}px)`;
      });
    });

    const place = (event) => {
      const box = pit.getBoundingClientRect();
      held.x = event.clientX - box.left;
      held.y = event.clientY - box.top;
    };
    discs.forEach((disc) => {
      disc.el.addEventListener('pointerdown', (event) => {
        dragged = false;
        held = { disc, startX: event.clientX, startY: event.clientY };
        place(event);
        disc.el.setPointerCapture(event.pointerId);
      });
      disc.el.addEventListener('pointermove', (event) => {
        if (!held || held.disc !== disc) return;
        place(event);
        if (Math.hypot(event.clientX - held.startX, event.clientY - held.startY) > 6) dragged = true;
      });
      ['pointerup', 'pointercancel'].forEach((type) => disc.el.addEventListener(type, () => { held = null; }));
    });
  }
}

// Copy email address
if (navigator.clipboard) {
  const copy = document.getElementById('copy-email');
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('tejasvarpe12@gmail.com');
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = 'Copy failed, please select the address';
    }
    setTimeout(() => { copy.textContent = 'Copy email address'; }, 2000);
  });
}
