/* ============================================================
   CIRCA project page — behaviour
   ============================================================ */

/* -------- Video configuration --------------------------------
   Fill in the YouTube IDs when the videos are uploaded. An empty
   string renders a poster placeholder instead of an empty frame.
   ------------------------------------------------------------ */
const VIDEOS = {
  s1:  "",
  s2a: "",
  s2b: "",
  s2c: ""
};

/* ---------------- S1 method walkthrough ---------------- */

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
    iframe.title = 'CIRCA: method walkthrough';
    iframe.loading = 'lazy';
    iframe.allow = 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    iframe.allowFullscreen = true;

    wrap.appendChild(iframe);
    slot.replaceChildren(wrap);

    const note = document.getElementById('video-note-s1');
    if (note) note.hidden = true;
    return;
  }

  // No video yet: show a clean still, with the status line placed under the figure.
  const wrap = document.createElement('div');
  wrap.className = 'video-placeholder';

  const img = document.createElement('img');
  img.src = 'assets/img/video-s1-poster.webp';
  img.width = 1600;
  img.height = 900;
  img.loading = 'lazy';
  img.alt = 'A frame from the CIRCA method walkthrough showing the planner selecting a subtask in a reconstructed office scene.';

  wrap.append(img);
  slot.replaceChildren(wrap);

  const note = document.getElementById('video-note-s1');
  if (note) note.hidden = false;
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

/* ---------------- Comparison clips ---------------- */

function pauseAllCases() {
  document.querySelectorAll('.case-video').forEach((video) => {
    video.pause();
    const media = video.closest('.case-media');
    if (media) media.classList.remove('is-playing');
  });
}

function setupCaseVideos() {
  const tabs = Array.from(document.querySelectorAll('.case-tab'));

  document.querySelectorAll('.case-media').forEach((media) => {
    const video = media.querySelector('.case-video');
    const toggle = media.querySelector('.play-toggle');
    if (!video || !toggle) return;

    const play = () => {
      pauseAllCases();
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      media.classList.add('is-playing');
    };

    const pause = () => {
      video.pause();
      media.classList.remove('is-playing');
    };

    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      if (video.paused) play(); else pause();
    });

    video.addEventListener('click', () => {
      if (video.paused) play(); else pause();
    });

    video.addEventListener('pause', () => media.classList.remove('is-playing'));
    video.addEventListener('play', () => media.classList.add('is-playing'));
  });

  if (!tabs.length) return;

  const select = (index, moveFocus) => {
    pauseAllCases();
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) {
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      }
    });
    if (moveFocus) tabs[index].focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i, false));
    tab.addEventListener('keydown', (event) => {
      let next = null;
      if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      if (next === null) return;
      event.preventDefault();
      select(next, true);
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
  setupCaseVideos();
  setupCopy();
});
