(() => {
  const { palette, terms, layers, packetParts, handshakeScripts, routerHops, quiz } = window.PacketData;
  const { createBiscuitPortrait, curvePoint, strokeCurve, drawNode, drawPacketBadge } = window.PacketArt;
  const byId = (id) => document.getElementById(id);

  function observeVisibility(elementId, onEnter, onLeave) {
    const el = byId(elementId);
    if (!el) return;
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) onEnter();
        else if (onLeave) onLeave();
      });
    }, { threshold: 0.22 }).observe(el);
  }

  function initTooltips() {
    const popover = byId('tooltip-popover');
    const titleEl = byId('tooltip-title');
    const bodyEl = byId('tooltip-body');

    const show = (btn) => {
      const entry = terms[btn.dataset.term];
      if (!entry) return;
      titleEl.textContent = entry.title;
      bodyEl.textContent = entry.body;
      popover.classList.remove('hidden');
      const rect = btn.getBoundingClientRect();
      popover.style.top = `${Math.max(12, rect.top - popover.offsetHeight - 10)}px`;
      popover.style.left = `${Math.min(window.innerWidth - popover.offsetWidth - 12, Math.max(12, rect.left))}px`;
    };
    const hide = () => popover.classList.add('hidden');

    document.querySelectorAll('.term').forEach((btn) => {
      btn.addEventListener('mouseenter', () => show(btn));
      btn.addEventListener('focus', () => show(btn));
      btn.addEventListener('mouseleave', hide);
      btn.addEventListener('blur', hide);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        show(btn);
      });
    });
    document.addEventListener('click', hide);
  }

  function initProgressBar() {
    const fill = byId('journey-fill');
    const traveler = byId('journey-traveler');
    const label = byId('journey-stage-label');
    const pill = byId('step-pill');
    const sections = Array.from(document.querySelectorAll('section[data-step]'));

    const update = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
      fill.style.width = `${pct}%`;
      traveler.style.left = `${pct}%`;

      const probe = window.scrollY + 180;
      const active = sections.reduce((acc, sec) => (sec.offsetTop <= probe ? sec : acc), sections[0]);
      if (active) {
        label.textContent = active.dataset.title;
        pill.textContent = `${active.dataset.step} / 10`;
      }
    };

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  function initHero() {
    const canvas = byId('hero-cat-canvas');
    const ctx = canvas.getContext('2d');
    const statusChip = byId('hero-status-chip');
    const toggleBtn = byId('hero-toggle-btn');
    const portrait = createBiscuitPortrait(canvas.width, canvas.height);

    const cols = 12;
    const rows = 9;
    const tw = canvas.width / cols;
    const th = canvas.height / rows;
    const tiles = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        tiles.push({ sx: c * tw, sy: r * th, delay: r * 0.04 + (cols - c) * 0.03 });
      }
    }

    let shattered = false;
    let manualOverride = false;
    let animT = 0;
    let rafId = null;

    const render = () => {
      ctx.fillStyle = '#17344d';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (!shattered && animT <= 0.001) {
        ctx.drawImage(portrait, 0, 0);
        statusChip.textContent = 'Whole Photo';
        return;
      }

      let allGone = true;
      for (const tile of tiles) {
        const local = Math.max(0, Math.min(1, (animT - tile.delay) * 1.55));
        if (local < 1) allGone = false;

        if (local <= 0) {
          ctx.drawImage(portrait, tile.sx, tile.sy, tw, th, tile.sx, tile.sy, tw, th);
          continue;
        }

        const ease = local * local;
        const tx = tile.sx + (canvas.width * 0.92 - tile.sx) * ease;
        const ty = tile.sy + (canvas.height * 0.96 - tile.sy) * ease + Math.sin(local * Math.PI) * -28;
        const scale = 1 - ease * 0.55;

        ctx.save();
        ctx.globalAlpha = 1 - ease * 0.85;
        ctx.translate(tx + tw / 2, ty + th / 2);
        ctx.scale(scale, scale);
        ctx.drawImage(portrait, tile.sx, tile.sy, tw, th, -tw / 2, -th / 2, tw - 2, th - 2);
        ctx.strokeStyle = palette.gold;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-tw / 2, -th / 2, tw - 2, th - 2);
        ctx.restore();
      }

      if (allGone && shattered) {
        statusChip.textContent = '~2,055 Packets Sent';
        ctx.fillStyle = palette.mint;
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('2,055 slices sent into the cable.', canvas.width / 2, canvas.height / 2);
      } else if (shattered) {
        statusChip.textContent = 'Splitting & Sending';
      }
    };

    const tick = () => {
      animT = shattered ? Math.min(1.5, animT + 0.025) : Math.max(0, animT - 0.04);
      render();
      if ((shattered && animT < 1.5) || (!shattered && animT > 0)) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const syncButton = () => {
      toggleBtn.textContent = shattered ? 'Reassemble Photo' : 'Shatter & Send Biscuit';
    };

    toggleBtn.addEventListener('click', () => {
      manualOverride = true;
      shattered = !shattered;
      syncButton();
      if (!rafId) tick();
    });

    window.addEventListener('scroll', () => {
      if (manualOverride) return;
      const next = window.scrollY > 150;
      if (next !== shattered) {
        shattered = next;
        syncButton();
        if (!rafId) tick();
      }
    }, { passive: true });

    render();
  }

  function initTrafficSim() {
    const canvas = byId('traffic-canvas');
    const ctx = canvas.getContext('2d');
    const blockBtn = byId('mode-block-btn');
    const packetsBtn = byId('mode-packets-btn');
    const roadblockToggle = byId('roadblock-toggle');
    const caption = byId('traffic-caption');

    let mode = 'packets';
    let blocked = roadblockToggle.checked;
    let packets = [];
    let blockT = 0.06;
    let inView = false;
    let rafId = null;
    let pauseUntil = 0;

    const resetWave = () => {
      const colors = [palette.coral, palette.navy, palette.mint, '#d49d1a'];
      packets = Array.from({ length: 12 }, (_, i) => ({
        t: -i * 0.095,
        lane: i % 2 === 0 ? -64 : 64,
        color: colors[i % colors.length],
        label: `#${i + 1}`
      }));
      blockT = 0.06;
      pauseUntil = 0;
    };

    const updateCaption = () => {
      if (mode === 'block') {
        caption.innerHTML = blocked
          ? '<strong>One Giant Block + Roadblock:</strong> The giant crate stops at the blocked bridge and traps every packet behind it.'
          : '<strong>One Giant Block:</strong> One oversized block fills the main road while everyone else waits behind it.';
      } else {
        caption.innerHTML = blocked
          ? '<strong>Many Small Packets + Roadblock:</strong> Packets skip the blocked bridge and share the detour road.'
          : '<strong>Many Small Packets:</strong> Packets share both roads and take turns side by side.';
      }
    };

    const drawFrame = (now, advance) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      strokeCurve(ctx, 90, 810, 150, -64, 32, true);
      strokeCurve(ctx, 90, 810, 150, 64, 32, true);
      drawNode(ctx, 82, 150, 32, 'Sender');
      drawNode(ctx, 818, 150, 32, 'Friend');

      if (blocked) {
        const rb = curvePoint(90, 810, 150, -64, 0.5);
        ctx.fillStyle = palette.coral;
        ctx.fillRect(rb.x - 18, rb.y - 16, 36, 32);
        ctx.fillStyle = palette.snow;
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('BLOCK', rb.x, rb.y + 4);
      }

      const waiting = advance && pauseUntil > 0 && now < pauseUntil;
      if (advance && pauseUntil > 0 && now >= pauseUntil) resetWave();

      if (mode === 'block') {
        const stopAt = blocked ? 0.39 : 0.92;
        if (advance && !waiting) {
          if (blockT < stopAt) blockT += 0.0032;
          else pauseUntil = now + 1600;
        }

        const pt = curvePoint(90, 810, 150, -64, blockT);
        ctx.fillStyle = palette.gold;
        ctx.fillRect(pt.x - 56, pt.y - 21, 112, 42);
        ctx.strokeStyle = palette.navy;
        ctx.lineWidth = 3;
        ctx.strokeRect(pt.x - 56, pt.y - 21, 112, 42);
        ctx.fillStyle = palette.navy;
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GIANT FILE', pt.x, pt.y + 4);

        for (let k = 1; k <= 4; k++) {
          const qpt = curvePoint(90, 810, 150, -64, Math.max(0.06, blockT - 0.09 - k * 0.055));
          ctx.fillStyle = palette.navy;
          ctx.fillRect(qpt.x - 10, qpt.y - 8, 20, 16);
        }

        if (blocked && blockT >= 0.38) {
          ctx.fillStyle = palette.coral;
          ctx.font = 'bold 13px sans-serif';
          ctx.fillText('Blocked. All traffic behind it stops.', pt.x, pt.y - 30);
        }
        return;
      }

      let finished = true;
      for (const p of packets) {
        if (advance && !waiting && p.t <= 1.04) p.t += 0.0055;
        if (p.t <= 1.04) finished = false;
        if (p.t < 0 || p.t > 1) continue;

        const pt = curvePoint(90, 810, 150, blocked ? 64 : p.lane, p.t);
        drawPacketBadge(ctx, pt.x, pt.y, p.label, p.color);
      }
      if (advance && !waiting && finished) pauseUntil = now + 1500;
    };

    const tick = (now) => {
      if (!inView) {
        rafId = null;
        return;
      }
      drawFrame(now, true);
      rafId = requestAnimationFrame(tick);
    };

    const switchMode = (next) => {
      mode = next;
      blockBtn.classList.toggle('active', next === 'block');
      packetsBtn.classList.toggle('active', next === 'packets');
      blockBtn.setAttribute('aria-pressed', String(next === 'block'));
      packetsBtn.setAttribute('aria-pressed', String(next === 'packets'));
      resetWave();
      updateCaption();
      drawFrame(performance.now(), false);
    };

    blockBtn.addEventListener('click', () => switchMode('block'));
    packetsBtn.addEventListener('click', () => switchMode('packets'));
    roadblockToggle.addEventListener('change', () => {
      blocked = roadblockToggle.checked;
      resetWave();
      updateCaption();
      drawFrame(performance.now(), false);
    });

    resetWave();
    drawFrame(performance.now(), false);
    observeVisibility(
      'packet-switching',
      () => { inView = true; if (!rafId) rafId = requestAnimationFrame(tick); },
      () => { inView = false; }
    );
  }

  function initLayers() {
    const buttons = Array.from(document.querySelectorAll('.doll-layer'));
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.toggle('active', b === btn));
        const info = layers[btn.dataset.layer];
        byId('inspector-tag').textContent = info.tag;
        byId('inspector-title').textContent = info.title;
        byId('inspector-job').textContent = info.job;
        byId('inspector-analogy').textContent = info.analogy;
      });
    });
  }

  function initFileSlicer() {
    const slider = byId('filesize-slider');
    const sizeText = byId('filesize-display');
    const countText = byId('packet-count-display');
    const grid = byId('slice-grid');
    const note = byId('slice-grid-note');

    const minLog = Math.log10(1000);
    const maxLog = Math.log10(1_000_000_000);

    const formatBytes = (bytes) => {
      if (bytes < 1000) return `${bytes} B`;
      if (bytes < 1_000_000) return `${(bytes / 1000).toFixed(1)} KB`;
      if (bytes < 1_000_000_000) return `${(bytes / 1_000_000).toFixed(2)} MB`;
      return `${(bytes / 1_000_000_000).toFixed(2)} GB`;
    };

    const render = (bytes) => {
      const count = Math.max(1, Math.ceil(bytes / 1460));
      sizeText.textContent = `${formatBytes(bytes)} (${bytes.toLocaleString()} bytes)`;
      countText.textContent = count.toLocaleString();

      const previewCount = Math.min(count, 60);
      grid.innerHTML = '';
      for (let i = 0; i < previewCount; i++) {
        const cell = document.createElement('span');
        cell.className = 'slice-cell';
        grid.appendChild(cell);
      }
      note.textContent = count > 60
        ? `Showing 60 of ${count.toLocaleString()} packets`
        : `All ${count.toLocaleString()} packet${count === 1 ? '' : 's'} shown`;
    };

    slider.addEventListener('input', () => {
      const bytes = Math.round(Math.pow(10, minLog + (Number(slider.value) / 1000) * (maxLog - minLog)));
      render(bytes);
    });

    slider.value = String(Math.round(((Math.log10(3_000_000) - minLog) / (maxLog - minLog)) * 1000));
    render(3_000_000);
  }

  function initPacketInspector() {
    const tabs = Array.from(document.querySelectorAll('.sandwich-part'));
    const box = byId('packet-summary-box');

    const select = (key) => {
      tabs.forEach((tab) => tab.classList.toggle('active', tab.dataset.part === key));
      const section = packetParts[key];
      box.innerHTML = `
        <strong>${section.title}</strong>
        <div class="summary-fields">
          ${section.fields.map((f) => `
            <div class="summary-field-card">
              <strong>${f.name}</strong>
              <p>${f.desc}</p>
              <span>Analogy: ${f.analogy}</span>
            </div>
          `).join('')}
        </div>
      `;
    };

    tabs.forEach((tab) => tab.addEventListener('click', () => select(tab.dataset.part)));
    select('eth-hdr');
  }

  function initHandshake() {
    const thread = byId('chat-thread');
    const tcpBtn = byId('proto-tcp-btn');
    const udpBtn = byId('proto-udp-btn');

    let proto = 'tcp';
    let stepTimer = null;
    let loopTimer = null;
    let inView = false;

    const clearTimers = () => {
      clearInterval(stepTimer);
      clearTimeout(loopTimer);
      stepTimer = null;
      loopTimer = null;
    };

    const play = () => {
      clearTimers();
      thread.innerHTML = '';
      const messages = handshakeScripts[proto];
      let idx = 0;

      const appendNext = () => {
        if (idx >= messages.length) {
          clearInterval(stepTimer);
          stepTimer = null;
          if (inView) {
            loopTimer = setTimeout(() => { if (inView) play(); }, 2400);
          }
          return;
        }
        const msg = messages[idx++];
        const bubble = document.createElement('div');
        bubble.className = `bubble ${msg.side === 'left' ? 'bubble-left' : 'bubble-right'}`;
        bubble.innerHTML = `<span class="bubble-flag">${msg.flag}</span>${msg.text}`;
        thread.appendChild(bubble);
      };

      appendNext();
      stepTimer = setInterval(appendNext, 700);
    };

    tcpBtn.addEventListener('click', () => {
      proto = 'tcp';
      tcpBtn.classList.add('active');
      udpBtn.classList.remove('active');
      play();
    });

    udpBtn.addEventListener('click', () => {
      proto = 'udp';
      udpBtn.classList.add('active');
      tcpBtn.classList.remove('active');
      play();
    });

    observeVisibility(
      'handshake',
      () => { inView = true; if (!stepTimer && !loopTimer) play(); },
      () => { inView = false; clearTimers(); }
    );
  }

  function initRouterHops() {
    const map = byId('hop-map');
    const deviceEl = byId('hop-device');
    const macEl = byId('hop-mac');
    const ttlEl = byId('hop-ttl');
    const nextBtn = byId('hop-next-btn');
    const hintEl = byId('hop-step-hint');

    let hopIndex = 0;
    let ttl = 64;

    const render = () => {
      map.innerHTML = '';
      routerHops.forEach((hop, idx) => {
        const node = document.createElement('div');
        node.className = 'hop-node';
        if (idx < hopIndex) node.classList.add('visited');
        if (idx === hopIndex) node.classList.add('current');
        node.innerHTML = `
          <span class="hop-icon" aria-hidden="true">${hop.icon}</span>
          <span class="hop-name">${hop.name}</span>
          <span class="hop-mac-tag">${hop.mac}</span>
        `;
        map.appendChild(node);
      });

      deviceEl.textContent = routerHops[hopIndex].name;
      macEl.textContent = routerHops[hopIndex].mac;
      ttlEl.textContent = String(ttl);

      const done = hopIndex === routerHops.length - 1;
      nextBtn.textContent = done ? 'Send Packet Again' : 'Move to Next Hop →';
      hintEl.textContent = done
        ? 'Arrived. IP stayed fixed while MAC swapped at each hop.'
        : `Hop ${hopIndex + 1} of ${routerHops.length}`;
    };

    nextBtn.addEventListener('click', () => {
      if (hopIndex >= routerHops.length - 1) {
        hopIndex = 0;
        ttl = 64;
      } else {
        hopIndex++;
        ttl--;
      }
      render();
    });
    render();
  }

  function initFibreLab() {
    const canvas = byId('fibre-canvas');
    const ctx = canvas.getContext('2d');
    const singleBtn = byId('fibre-single-btn');
    const wdmBtn = byId('fibre-wdm-btn');
    const distSlider = byId('distance-slider');

    let mode = 'single';
    let offset = -180;
    let inView = false;
    let rafId = null;
    let pauseUntil = 0;
    const bits = '1011001011010110';

    const drawFrame = (now, advance) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = '#17344d';
      ctx.fillRect(40, 38, w - 80, h - 76);
      ctx.strokeStyle = 'rgba(252, 252, 252, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(40, 38, w - 80, h - 76);

      const coreTop = 84;
      const coreH = 72;
      ctx.fillStyle = '#102a42';
      ctx.fillRect(40, coreTop, w - 80, coreH);

      ctx.fillStyle = '#cce0f0';
      ctx.font = '12px sans-serif';
      ctx.fillText('Cladding (125 µm glass — reflects escaping light back in)', 54, 62);
      ctx.fillText('Core (9 µm pure glass — thinner than a human hair)', 54, 194);

      ctx.fillStyle = palette.mint;
      ctx.fillRect(14, coreTop + 14, 26, coreH - 28);
      ctx.fillStyle = palette.gold;
      ctx.fillRect(w - 40, coreTop + 14, 26, coreH - 28);

      const waiting = advance && pauseUntil > 0 && now < pauseUntil;
      if (advance && pauseUntil > 0 && now >= pauseUntil) {
        offset = -220;
        pauseUntil = 0;
      }
      if (advance && !waiting) offset += 3.2;

      if (mode === 'single') {
        const segW = 64;
        ctx.beginPath();
        for (let x = 42; x <= w - 42; x += segW) {
          const idx = Math.floor((x - 42) / segW);
          const y = idx % 2 === 0 ? coreTop + 8 : coreTop + coreH - 8;
          if (x === 42) ctx.moveTo(x, coreTop + coreH / 2);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(6, 214, 160, 0.35)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        let visible = false;
        for (let i = 0; i < bits.length; i++) {
          const px = 48 + offset - i * 32;
          if (px < 46 || px > w - 46) continue;
          visible = true;
          const py = coreTop + coreH / 2 + Math.sin(((px - 42) / segW) * Math.PI) * (coreH / 2 - 14);
          if (bits[i] === '1') {
            ctx.fillStyle = palette.mint;
            ctx.beginPath();
            ctx.arc(px, py, 6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.strokeStyle = 'rgba(252, 252, 252, 0.45)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(px, py, 4, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        if (advance && !waiting && offset > w + bits.length * 32 && !visible) pauseUntil = now + 1000;
      } else {
        const lanes = [
          { color: palette.gold, label: 'λ₁ Biscuit (fluffy.jpg)' },
          { color: palette.mint, label: 'λ₂ Video Call' },
          { color: palette.coral, label: 'λ₃ Music Stream' },
          { color: palette.snow, label: 'λ₄ Web Page' }
        ];
        let visible = false;
        lanes.forEach((lane, idx) => {
          const ly = coreTop + 13 + idx * 15;
          ctx.strokeStyle = lane.color;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(42, ly);
          ctx.lineTo(w - 42, ly);
          ctx.stroke();

          for (let p = 0; p < 5; p++) {
            const px = 48 + offset * (1 + idx * 0.08) - p * 95;
            if (px < 46 || px > w - 46) continue;
            visible = true;
            ctx.fillStyle = palette.snow;
            ctx.beginPath();
            ctx.arc(px, ly, 4, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = lane.color;
          ctx.font = 'bold 11px monospace';
          ctx.fillText(lane.label, w - 215, ly + 3);
        });
        if (advance && !waiting && offset > w + 420 && !visible) pauseUntil = now + 1000;
      }
    };

    const tick = (now) => {
      if (!inView) {
        rafId = null;
        return;
      }
      drawFrame(now, true);
      rafId = requestAnimationFrame(tick);
    };

    const switchMode = (next) => {
      mode = next;
      singleBtn.classList.toggle('active', next === 'single');
      wdmBtn.classList.toggle('active', next === 'wdm');
      offset = -180;
      pauseUntil = 0;
      drawFrame(performance.now(), false);
    };

    singleBtn.addEventListener('click', () => switchMode('single'));
    wdmBtn.addEventListener('click', () => switchMode('wdm'));

    const updateDelay = (km) => {
      const ms = km * 0.005;
      byId('distance-display').textContent = `${km.toLocaleString()} km`;
      byId('oneway-delay').textContent = `${ms.toFixed(1)} ms`;
      byId('rtt-delay').textContent = `${(ms * 2).toFixed(1)} ms`;
      byId('amp-count').textContent = `~${Math.max(1, Math.floor(km / 75))} repeaters`;
    };
    distSlider.addEventListener('input', () => updateDelay(Number(distSlider.value)));
    updateDelay(10000);

    drawFrame(performance.now(), false);
    observeVisibility(
      'fibre-light',
      () => { inView = true; if (!rafId) rafId = requestAnimationFrame(tick); },
      () => { inView = false; }
    );
  }

  function initRaceRebuild() {
    const raceCanvas = byId('race-canvas');
    const rCtx = raceCanvas.getContext('2d');
    const jigsawCanvas = byId('jigsaw-canvas');
    const jCtx = jigsawCanvas.getContext('2d');
    const confettiCanvas = byId('confetti-canvas');
    const cCtx = confettiCanvas.getContext('2d');
    const logEl = byId('tcp-log');
    const countEl = byId('pieces-count');
    const finBadge = byId('fin-badge');

    const portrait = createBiscuitPortrait(jigsawCanvas.width, jigsawCanvas.height);
    const cols = 4;
    const rows = 3;
    const total = cols * rows;
    const missingId = 4;

    let landed = new Set();
    let packets = [];
    let confetti = [];
    let running = false;
    let inView = false;
    let rafId = null;
    let loopTimer = null;
    let resendTimer = null;

    const drawJigsaw = () => {
      const pw = jigsawCanvas.width / cols;
      const ph = jigsawCanvas.height / rows;
      jCtx.clearRect(0, 0, jigsawCanvas.width, jigsawCanvas.height);

      for (let i = 0; i < total; i++) {
        const x = (i % cols) * pw;
        const y = Math.floor(i / cols) * ph;
        if (landed.has(i)) {
          jCtx.drawImage(portrait, x, y, pw, ph, x, y, pw, ph);
          jCtx.strokeStyle = 'rgba(252,252,252,0.5)';
          jCtx.lineWidth = 1.5;
          jCtx.strokeRect(x, y, pw, ph);
          continue;
        }
        const gap = running && i === missingId && landed.size >= 8;
        jCtx.fillStyle = gap ? '#5a1b2b' : '#17344d';
        jCtx.fillRect(x, y, pw, ph);
        jCtx.strokeStyle = gap ? palette.coral : 'rgba(252,252,252,0.22)';
        jCtx.lineWidth = gap ? 3 : 1.5;
        jCtx.strokeRect(x + 1, y + 1, pw - 2, ph - 2);
        jCtx.fillStyle = gap ? palette.gold : '#9bb4ca';
        jCtx.font = 'bold 12px monospace';
        jCtx.textAlign = 'center';
        jCtx.fillText(gap ? `#${i + 1} LOST` : `#${i + 1}`, x + pw / 2, y + ph / 2 + 4);
      }
      countEl.textContent = `${landed.size} / ${total}`;
    };

    const runConfetti = () => {
      const colors = [palette.coral, palette.gold, palette.mint, palette.navy, palette.snow];
      confetti = Array.from({ length: 65 }, (_, i) => ({
        x: Math.random() * confettiCanvas.width,
        y: -Math.random() * 60,
        vx: (Math.random() - 0.5) * 3,
        vy: 1.8 + Math.random() * 3,
        color: colors[i % colors.length],
        size: 4 + Math.random() * 4
      }));

      const step = () => {
        cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        let alive = false;
        for (const p of confetti) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < confettiCanvas.height + 10) alive = true;
          cCtx.fillStyle = p.color;
          cCtx.fillRect(p.x, p.y, p.size, p.size);
        }
        if (alive) requestAnimationFrame(step);
        else cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      };
      step();
    };

    const drawRace = () => {
      rCtx.clearRect(0, 0, raceCanvas.width, raceCanvas.height);
      strokeCurve(rCtx, 45, 475, 145, -82, 10, false);
      strokeCurve(rCtx, 45, 475, 145, 82, 10, false);

      rCtx.fillStyle = palette.navy;
      rCtx.font = 'bold 12px sans-serif';
      rCtx.textAlign = 'center';
      rCtx.fillText('North Path', 260, 42);
      rCtx.fillText('South Path', 260, 260);
      drawNode(rCtx, 42, 145, 22, 'YOU');
      drawNode(rCtx, 478, 145, 22, 'FRIEND');

      if (!running) return;

      let droppedNow = false;
      for (const p of packets) {
        if (p.done) continue;
        p.t += p.speed;
        if (p.t < 0) continue;

        if (p.status === 'will-drop' && p.t >= 0.55) {
          p.status = 'dropped';
          p.done = true;
          logEl.innerHTML = `<span style="color:#b91c48"><strong>Packet #${p.id + 1} dropped.</strong> Receiver requests a resend via ACK.</span>`;
          droppedNow = true;
          continue;
        }

        if (p.t >= 1) {
          p.done = true;
          if (p.status === 'duplicate' || landed.has(p.id)) {
            logEl.innerHTML = `<span style="color:#8a5a00"><strong>Duplicate Packet #${p.id + 1}</strong> arrived and was discarded.</span>`;
          } else {
            landed.add(p.id);
            drawJigsaw();
            if (landed.size === total) {
              finBadge.classList.remove('hidden');
              logEl.innerHTML = '<span style="color:#058564"><strong>All 12 pieces reordered and rebuilt.</strong> Photo complete.</span>';
              runConfetti();
              if (inView && !loopTimer) {
                loopTimer = setTimeout(() => {
                  loopTimer = null;
                  if (inView) start();
                }, 3000);
              }
            }
          }
          continue;
        }

        const pt = curvePoint(45, 475, 145, p.via === 'north' ? -82 : 82, p.t);
        const fill = p.status === 'duplicate' ? palette.gold : (p.status === 'will-drop' ? palette.coral : palette.mint);
        drawPacketBadge(rCtx, pt.x, pt.y, `#${p.id + 1}`, fill, p.status === 'duplicate' ? palette.navy : palette.snow);
      }

      if (droppedNow) {
        resendTimer = setTimeout(() => {
          resendTimer = null;
          if (running) packets.push({ id: missingId, via: 'south', t: 0, speed: 0.014, status: 'normal', done: false });
        }, 800);
      }
    };

    const tick = () => {
      if (!inView) {
        rafId = null;
        return;
      }
      drawRace();
      rafId = requestAnimationFrame(tick);
    };

    const start = () => {
      clearTimeout(loopTimer);
      clearTimeout(resendTimer);
      loopTimer = null;
      resendTimer = null;
      running = true;
      landed = new Set();
      finBadge.classList.add('hidden');
      drawJigsaw();

      const order = [0, 3, 1, 6, 2, 7, 4, 9, 5, 11, 8, 10];
      packets = order.map((id, slot) => ({
        id,
        via: slot % 2 === 0 ? 'north' : 'south',
        t: -slot * 0.08,
        speed: 0.008 + Math.random() * 0.006,
        status: id === missingId ? 'will-drop' : 'normal',
        done: false
      }));
      packets.push({ id: 1, via: 'south', t: -0.55, speed: 0.007, status: 'duplicate', done: false });
      logEl.textContent = 'Sent 12 packets across the North and South paths.';
      if (inView && !rafId) rafId = requestAnimationFrame(tick);
    };

    drawRace();
    drawJigsaw();
    byId('start-race-btn').addEventListener('click', start);

    observeVisibility(
      'the-rebuild',
      () => { inView = true; start(); },
      () => {
        inView = false;
        running = false;
        clearTimeout(loopTimer);
        clearTimeout(resendTimer);
        loopTimer = null;
        resendTimer = null;
      }
    );
  }

  function initQuiz() {
    const container = byId('quiz-container');
    const scoreEl = byId('quiz-score');
    const results = new Map();

    quiz.forEach((item, qIdx) => {
      const wrap = document.createElement('div');
      wrap.className = 'quiz-q';

      const prompt = document.createElement('p');
      prompt.textContent = item.q;
      wrap.appendChild(prompt);

      const opts = document.createElement('div');
      opts.className = 'quiz-options';
      const feedback = document.createElement('div');
      feedback.className = 'quiz-feedback';

      item.options.forEach((label, oIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-opt';
        btn.textContent = label;
        btn.addEventListener('click', () => {
          if (results.has(qIdx)) return;
          const correct = oIdx === item.answer;
          results.set(qIdx, correct);
          btn.classList.add(correct ? 'correct' : 'wrong');
          if (!correct) opts.children[item.answer].classList.add('correct');
          Array.from(opts.children).forEach((b) => { b.disabled = true; });
          feedback.textContent = (correct ? 'Correct. ' : 'Incorrect. ') + item.explain;

          const score = Array.from(results.values()).filter(Boolean).length;
          scoreEl.textContent = `Score: ${score} / ${quiz.length}`;
        });
        opts.appendChild(btn);
      });

      wrap.append(opts, feedback);
      container.appendChild(wrap);
    });
  }

  initTooltips();
  initProgressBar();
  initHero();
  initTrafficSim();
  initLayers();
  initFileSlicer();
  initPacketInspector();
  initHandshake();
  initRouterHops();
  initFibreLab();
  initRaceRebuild();
  initQuiz();
})();
