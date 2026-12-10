/* ============================================================
   CIRCA project page — behaviour
   ============================================================ */

/* -------- Video configuration --------------------------------
   S1 plays from the 1080p file shipped with the page. Fill in a
   YouTube ID to switch that slot to an embed instead.
   ------------------------------------------------------------ */
const VIDEOS = {
  s1: ""
};

const S1_FILE = 'assets/video/s1-walkthrough.mp4';

/* ---------------- S1 video walkthrough ---------------- */

function renderVideoSlot() {
  const slot = document.getElementById('video-slot-s1');
  if (!slot) return;

  const id = VIDEOS.s1;

  if (id) {
    const wrap = document.createElement('div');
    wrap.className = 'video-embed';

    const iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) +
                 '?rel=0&modestbranding=1';
    iframe.title = 'CIRCA: video walkthrough';
    iframe.loading = 'lazy';
    iframe.allow = 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;

    wrap.appendChild(iframe);
    slot.replaceChildren(wrap);
    return;
  }

  const video = document.createElement('video');
  video.className = 'video-file';
  video.src = S1_FILE;
  video.poster = 'assets/img/video-s1-poster.webp';
  video.controls = true;
  video.preload = 'metadata';
  video.playsInline = true;
  video.setAttribute('aria-label',
    'CIRCA video walkthrough: one instruction in an office, with the planner re-planning when the shelf is empty and when the client does not arrive.');

  slot.replaceChildren(video);
}

/* ---------------- Hero loop video ---------------- */

function setupHero() {
  const hero = document.getElementById('hero');
  const video = document.getElementById('hero-video');
  if (!hero || !video) return;

  let settled = false;
  const show = () => {
    if (settled) return;
    settled = true;
    if (video.dataset.poster) video.poster = video.dataset.poster;
    hero.hidden = false;
    const playing = video.play();
    if (playing && typeof playing.catch === 'function') playing.catch(() => {});
  };
  const hide = () => {
    if (settled) return;
    settled = true;
    hero.hidden = true;
  };

  // The hero block stays hidden until the loop clip really decodes, so the
  // page falls back to the teaser figure when the clip has not been rendered yet.
  video.addEventListener('loadeddata', show, { once: true });
  video.addEventListener('error', hide, { once: true });
  const source = video.querySelector('source');
  if (source) source.addEventListener('error', hide);

  video.load();

  // Safety net: if nothing loads, keep the teaser as the top visual.
  window.setTimeout(() => {
    if (!settled && video.readyState === 0) hide();
  }, 3500);
}

/* ---------------- Comparison carousel ---------------- */

function setupCaseCarousel() {
  const track = document.getElementById('case-track');
  const prev = document.getElementById('case-prev');
  const next = document.getElementById('case-next');
  const carousel = document.getElementById('case-carousel');
  const dots = Array.from(document.querySelectorAll('.case-dot'));
  if (!track) return;

  const slides = Array.from(track.querySelectorAll('.case-slide'));
  const videos = Array.from(track.querySelectorAll('.case-video'));
  const count = slides.length;
  if (!count) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const currentIndex = () => {
    const width = track.clientWidth;
    if (!width) return 0;
    return Math.max(0, Math.min(count - 1, Math.round(track.scrollLeft / width)));
  };

  const syncDots = () => {
    const index = currentIndex();
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === index);
      if (i === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };

  const goTo = (index) => {
    const target = ((index % count) + count) % count;
    track.scrollTo({
      left: target * track.clientWidth,
      behavior: reduceMotion.matches ? 'auto' : 'smooth'
    });
  };

  let scrollTick = null;
  track.addEventListener('scroll', () => {
    if (scrollTick) return;
    scrollTick = requestAnimationFrame(() => {
      scrollTick = null;
      syncDots();
    });
  }, { passive: true });

  if (prev) prev.addEventListener('click', () => goTo(currentIndex() - 1));
  if (next) next.addEventListener('click', () => goTo(currentIndex() + 1));

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i));
  });

  if (carousel) {
    carousel.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(currentIndex() - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(currentIndex() + 1);
      }
    });
  }

  // Play only the clip on screen; pause the others. Autoplay policies may
  // reject play(), so failures are ignored and retried on the next entry.
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const video = entry.target;
      if (entry.isIntersecting) {
        const playing = video.play();
        if (playing && typeof playing.catch === 'function') playing.catch(() => {});
      } else {
        video.pause();
      }
    });
  }, { threshold: 0.5 });
  videos.forEach((video) => observer.observe(video));

  // Start the clip that is showing now; the observer takes over from there.
  if (videos[0]) {
    const playing = videos[0].play();
    if (playing && typeof playing.catch === 'function') playing.catch(() => {});
  }

  // Click the picture to pause or resume; no overlay controls.
  videos.forEach((video) => {
    video.addEventListener('click', () => {
      if (video.paused) {
        const playing = video.play();
        if (playing && typeof playing.catch === 'function') playing.catch(() => {});
      } else {
        video.pause();
      }
    });
  });
}

/* ---------------- BibTeX copy ---------------- */

function setupCopy() {
  const button = document.getElementById('copy-bib');
  const pre = document.getElementById('bibtext');
  if (!button || !pre) return;

  const reset = () => {
    window.setTimeout(() => {
      button.textContent = 'Copy';
      button.classList.remove('is-done');
    }, 1600);
  };

  const legacyCopy = (text) => {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (err) { copied = false; }
    document.body.removeChild(area);
    return copied;
  };

  button.addEventListener('click', async () => {
    const text = pre.textContent.trim();
    let copied = false;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (err) {
      copied = false;
    }

    if (!copied) copied = legacyCopy(text);

    if (copied) {
      button.textContent = 'Copied';
      button.classList.add('is-done');
    } else {
      // Last resort: select the text so a plain Ctrl+C works.
      const range = document.createRange();
      range.selectNodeContents(pre);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      button.textContent = 'Press Ctrl+C';
    }
    reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderVideoSlot();
  setupHero();
  setupCaseCarousel();
  setupCopy();
});
