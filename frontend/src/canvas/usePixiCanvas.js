import { useEffect, useRef, useCallback } from 'react';
import * as PIXI from 'pixi.js';

export const WORLD_W = 1400;
export const WORLD_H = 900;
export const SPEED = 3;
export const PROXIMITY_RADIUS = 110;

// ─── Zone definitions (grid-aligned, professional layout) ─────────────────────
export const ROOM_ZONES = [
  { id: 'mern',      label: 'MERN STACK',         x: 80,   y: 80,   w: 240, h: 200, color: 0xC19A6B, textColor: '#1a1a1a' },
  { id: 'dsa',       label: 'DSA',                 x: 80,   y: 310,  w: 240, h: 140, color: 0xAA8055, textColor: '#1a1a1a' },
  { id: 'flutter',   label: 'Flutter',             x: 80,   y: 480,  w: 240, h: 140, color: 0xB38B5D, textColor: '#0d3b5c' },
  { id: 'finance',   label: 'Financial Modelling', x: 80,   y: 650,  w: 240, h: 140, color: 0xC19A6B, textColor: '#1b5e20' },
  
  { id: 'tasks',     label: 'Tasks',               x: 360,  y: 80,   w: 600, h: 540, color: 0xf5e6c8, textColor: '#5d4037' },
  { id: 'analytics', label: 'Data Analytics',      x: 360,  y: 650,  w: 280, h: 140, color: 0xf3e5f5, textColor: '#4a148c' },
  { id: 'python',    label: 'Python',              x: 680,  y: 650,  w: 280, h: 140, color: 0xfff9c4, textColor: '#f57f17' },
  
  { id: 'dayclubs',  label: 'Day Clubs',           x: 1000, y: 80,   w: 320, h: 200, color: 0xE8F5E9, textColor: '#2e7d32' },
  { id: 'tubstudio', label: 'TubeStudio',          x: 1000, y: 310,  w: 320, h: 200, color: 0xFFF3E0, textColor: '#e65100' },
  { id: 'speakup',   label: 'SpeakUP',             x: 1000, y: 540,  w: 320, h: 250, color: 0xFFCDD2, textColor: '#b71c1c' },
];

// ─── Desk grid for the main "Tasks" area ─────────────────────────────────────
function generateDeskGrid(startX, startY, cols, rows, deskW, deskH, gapX, gapY, prefix) {
  const desks = [];
  let id = 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      desks.push({
        x: startX + c * (deskW + gapX),
        y: startY + r * (deskH + gapY),
        w: deskW, h: deskH,
        label: `${prefix}${id++}`,
      });
    }
  }
  return desks;
}

const TASK_DESKS = generateDeskGrid(400, 110, 5, 5, 80, 56, 32, 40, 'A');

// ─── Tile drawing ─────────────────────────────────────────────────────────────
function drawTiledFloor(container) {
  const TILE = 48;
  const cols = Math.ceil(WORLD_W / TILE) + 1;
  const rows = Math.ceil(WORLD_H / TILE) + 1;
  const g = new PIXI.Graphics();

  // Base beige floor
  g.beginFill(0xe8d5a0);
  g.drawRect(0, 0, WORLD_W, WORLD_H);
  g.endFill();

  // Tile lines
  g.lineStyle(0.6, 0xc9b87a, 0.45);
  for (let c = 0; c <= cols; c++) {
    g.moveTo(c * TILE, 0);
    g.lineTo(c * TILE, WORLD_H);
  }
  for (let r = 0; r <= rows; r++) {
    g.moveTo(0, r * TILE);
    g.lineTo(WORLD_W, r * TILE);
  }

  // Subtle tile highlight (every other tile)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 2 === 0) {
        g.beginFill(0xf0dfa8, 0.18);
        g.drawRect(c * TILE + 0.5, r * TILE + 0.5, TILE - 1, TILE - 1);
        g.endFill();
      }
    }
  }

  container.addChild(g);
}

// ─── Green border trees & wooden fence ───────────────────────────────────────
function drawOuterFenceAndTrees(container) {
  const g = new PIXI.Graphics();
  
  // Wooden Fence Outer Border
  g.lineStyle(8, 0x3E2723, 1);
  g.drawRect(20, 20, WORLD_W - 40, WORLD_H - 40);

  // Hedge base
  g.lineStyle(0);
  g.beginFill(0x2E7D32, 1);
  g.drawRect(24, 24, WORLD_W - 48, 35); // top hedge
  g.drawRect(24, WORLD_H - 59, WORLD_W - 48, 35); // bottom hedge
  g.drawRect(24, 24, 35, WORLD_H - 48); // left hedge
  g.drawRect(WORLD_W - 59, 24, 35, WORLD_H - 48); // right hedge
  g.endFill();

  // Highlight leaves on hedge
  g.beginFill(0x4CAF50, 0.4);
  for(let i=0; i<300; i++){
      g.drawCircle(24 + Math.random() * (WORLD_W-48), 24 + Math.random()*35, 4 + Math.random()*6);
      g.drawCircle(24 + Math.random() * (WORLD_W-48), WORLD_H - 59 + Math.random()*35, 4 + Math.random()*6);
      g.drawCircle(24 + Math.random()*35, 24 + Math.random() * (WORLD_H-48), 4 + Math.random()*6);
      g.drawCircle(WORLD_W - 59 + Math.random()*35, 24 + Math.random() * (WORLD_H-48), 4 + Math.random()*6);
  }
  g.endFill();

  // Dense Trees
  const TREE_SIZE = 50;
  const STEP = 45;

  function drawTree(x, y) {
    // shadow
    g.beginFill(0x000000, 0.3);
    g.drawEllipse(x, y + 20, TREE_SIZE / 2, TREE_SIZE / 4);
    g.endFill();
    
    // trunk
    g.beginFill(0x5D4037, 1);
    g.drawRect(x - 5, y + 5, 10, 18);
    g.endFill();

    // leafy canopy
    g.beginFill(0x1B5E20, 1); // dark back
    g.drawCircle(x, y - 5, TREE_SIZE / 1.8);
    g.drawCircle(x - 12, y + 5, TREE_SIZE / 2.2);
    g.drawCircle(x + 12, y + 5, TREE_SIZE / 2.2);
    g.endFill();

    g.beginFill(0x388E3C, 1); // mid
    g.drawCircle(x - 6, y - 8, TREE_SIZE / 2.2);
    g.drawCircle(x + 8, y - 2, TREE_SIZE / 2.2);
    g.endFill();

    g.beginFill(0x4CAF50, 1); // light front highlights
    g.drawCircle(x - 10, y - 12, TREE_SIZE / 3);
    g.drawCircle(x + 4, y - 10, TREE_SIZE / 3.5);
    g.endFill();
  }

  // Top & bottom rows
  for (let x = 45; x <= WORLD_W - 45; x += STEP) {
    drawTree(x + (Math.random()*15 - 7), 50 + (Math.random()*10 - 5));
    drawTree(x + (Math.random()*15 - 7), WORLD_H - 60 + (Math.random()*10 - 5));
  }
  // Left & right columns
  for (let y = 90; y <= WORLD_H - 90; y += STEP) {
    drawTree(50 + (Math.random()*10 - 5), y + (Math.random()*15 - 7));
    drawTree(WORLD_W - 60 + (Math.random()*10 - 5), y + (Math.random()*15 - 7));
  }

  container.addChild(g);
}

// ─── Zone overlays ────────────────────────────────────────────────────────────
function drawZones(container) {
  ROOM_ZONES.forEach(zone => {
    const g = new PIXI.Graphics();
    
    // Wood floor base
    g.beginFill(zone.color, 0.95);
    g.drawRect(zone.x, zone.y, zone.w, zone.h);
    g.endFill();
    
    // Wood plank lines
    g.lineStyle(2, 0x000000, 0.15);
    for (let py = zone.y + 16; py < zone.y + zone.h; py += 16) {
      g.moveTo(zone.x, py);
      g.lineTo(zone.x + zone.w, py);
    }
    
    // Border
    g.lineStyle(4, 0x000000, 0.4);
    g.drawRect(zone.x, zone.y, zone.w, zone.h);

    if (zone.id !== 'tasks') {
      g.lineStyle(0);
      
      // Draw Sofas along the top wall
      g.beginFill(0x8D5524, 1); // Leather brown sofa
      
      const sofaW = Math.min(80, zone.w / 2.5 - 10);
      
      // Top left sofa L-shape
      g.drawRoundedRect(zone.x + 12, zone.y + 12, sofaW, 20, 4);
      g.drawRoundedRect(zone.x + 12, zone.y + 12, 22, 50, 4);
      
      // Top right sofa L-shape
      g.drawRoundedRect(zone.x + zone.w - sofaW - 12, zone.y + 12, sofaW, 20, 4);
      g.drawRoundedRect(zone.x + zone.w - 34, zone.y + 12, 22, 50, 4);
      
      // If it's a tall block, maybe side sofas too. The image shows side sofas for DSA.
      if (zone.id === 'dsa') {
        g.drawRoundedRect(zone.x + 12, zone.y + zone.h - 60, 20, 48, 4);
      }
      g.endFill();

      // White pillows on sofas
      g.beginFill(0xFFFFFF, 0.9);
      // Left sofa pillow
      g.drawPolygon([
        zone.x + 22, zone.y + 16,
        zone.x + 32, zone.y + 16,
        zone.x + 28, zone.y + 26,
        zone.x + 18, zone.y + 26
      ]);
      // Right sofa pillow
      g.drawPolygon([
        zone.x + zone.w - 32, zone.y + 16,
        zone.x + zone.w - 22, zone.y + 16,
        zone.x + zone.w - 18, zone.y + 26,
        zone.x + zone.w - 28, zone.y + 26
      ]);
      if (zone.id === 'dsa') {
         g.drawPolygon([
           zone.x + 14, zone.y + zone.h - 50,
           zone.x + 24, zone.y + zone.h - 50,
           zone.x + 24, zone.y + zone.h - 40,
           zone.x + 14, zone.y + zone.h - 40
         ]);
      }
      g.endFill();

      // Potted plants in bottom corners
      // Left plant
      g.beginFill(0x3E2723, 1); // Pot base
      g.drawCircle(zone.x + 20, zone.y + zone.h - 20, 9);
      g.beginFill(0x1B5E20, 1); // Dark leaves
      g.drawCircle(zone.x + 14, zone.y + zone.h - 22, 8);
      g.drawCircle(zone.x + 26, zone.y + zone.h - 18, 8);
      g.beginFill(0x4CAF50, 1); // Light leaves
      g.drawCircle(zone.x + 22, zone.y + zone.h - 28, 9);
      g.endFill();

      // Right plant
      g.beginFill(0x3E2723, 1);
      g.drawCircle(zone.x + zone.w - 20, zone.y + zone.h - 20, 9);
      g.beginFill(0x1B5E20, 1);
      g.drawCircle(zone.x + zone.w - 14, zone.y + zone.h - 22, 8);
      g.drawCircle(zone.x + zone.w - 26, zone.y + zone.h - 18, 8);
      g.beginFill(0x4CAF50, 1);
      g.drawCircle(zone.x + zone.w - 22, zone.y + zone.h - 28, 9);
      g.endFill();

      // Grid of cozy single chairs in the middle
      const chairsCols = Math.max(1, Math.floor(zone.w / 80));
      const chairsRows = Math.max(1, Math.floor(zone.h / 55) - 1);
      
      const startX = zone.x + (zone.w - ((chairsCols - 1) * 70)) / 2;
      const startY = zone.y + 75; 
      
      for (let r = 0; r < chairsRows; r++) {
        for (let c = 0; c < chairsCols; c++) {
          const cx = startX + c * 70;
          const cy = startY + r * 50;
          
          // Chair base (shadow/legs)
          g.beginFill(0x000000, 0.4);
          g.drawCircle(cx, cy + 4, 10);
          g.endFill();

          // Chair seat
          g.beginFill(zone.id === 'dsa' ? 0x6D4C41 : 0xF5F5F5, 1); // DSA brown chairs, others white
          g.drawRoundedRect(cx - 12, cy - 10, 24, 20, 5);
          g.endFill();
          
          // Chair back
          g.beginFill(zone.id === 'dsa' ? 0x5D4037 : 0xE0E0E0, 1);
          g.drawRoundedRect(cx - 12, cy - 14, 24, 8, 3);
          g.endFill();
        }
      }
    }

    container.addChild(g);

    // Modern big text at bottom center
    const label = new PIXI.Text(zone.label.toUpperCase(), {
      fontFamily: 'Inter, Arial, sans-serif',
      fontWeight: '900',
      fontSize: 22,
      fill: 0xFFFFFF,
      dropShadow: true,
      dropShadowColor: '#000000',
      dropShadowBlur: 5,
      dropShadowAngle: Math.PI / 3,
      dropShadowDistance: 2,
    });
    label.anchor.set(0.5, 1);
    label.x = zone.x + zone.w / 2;
    // Offset slightly for padding
    label.y = zone.y + zone.h - 12;
    container.addChild(label);
  });
}

// ─── Task desk grid ───────────────────────────────────────────────────────────
function drawDesksAndAnimate(container, appTicker) {
  const monitors = [];

  TASK_DESKS.forEach(desk => {
    const g = new PIXI.Graphics();

    // Desk top surface
    g.beginFill(0x8d6e63, 1);
    g.drawRoundedRect(desk.x, desk.y, desk.w, desk.h, 4);
    g.endFill();

    // Desk surface highlight
    g.beginFill(0xa1887f, 0.7);
    g.drawRoundedRect(desk.x + 3, desk.y + 3, desk.w - 6, desk.h * 0.4, 2);
    g.endFill();

    // Monitor frame
    g.beginFill(0x263238, 0.95);
    g.drawRoundedRect(desk.x + desk.w * 0.2, desk.y + 4, desk.w * 0.6, desk.h * 0.45, 2);
    g.endFill();
    
    container.addChild(g);

    // Glowing screen (Animated)
    const screen = new PIXI.Graphics();
    screen.beginFill(0x818cf8, 0.8);
    screen.drawRoundedRect(desk.x + desk.w * 0.22, desk.y + 5, desk.w * 0.56, desk.h * 0.35, 1);
    screen.endFill();
    container.addChild(screen);
    monitors.push({ el: screen, phase: Math.random() * Math.PI * 2, speed: 0.05 + Math.random() * 0.05 });

    // Chair (Animated slight floating)
    const chair = new PIXI.Graphics();
    chair.beginFill(0x546e7a, 1); // chair back
    chair.drawRoundedRect(-desk.w * 0.25, -desk.h * 0.2, desk.w * 0.5, desk.h * 0.4, 3);
    chair.endFill();
    chair.x = desk.x + desk.w / 2;
    chair.y = desk.y + desk.h + 8;
    container.addChild(chair);
    monitors.push({ el: chair, chairPhase: Math.random() * Math.PI * 2, isChair: true });

    // Desk label chip
    const chipBg = new PIXI.Graphics();
    chipBg.beginFill(0x4FC3F7, 1);
    chipBg.drawRoundedRect(desk.x + 2, desk.y + desk.h - 14, 32, 13, 3);
    chipBg.endFill();
    container.addChild(chipBg);

    const chipText = new PIXI.Text(desk.label, { fontFamily: 'Inter, Arial, sans-serif', fontSize: 8, fontWeight: '700', fill: 0xffffff });
    chipText.x = desk.x + 4;
    chipText.y = desk.y + desk.h - 13;
    container.addChild(chipText);
  });

  // Ticker for blinking screens and floating chairs
  appTicker.add(() => {
    monitors.forEach(item => {
      if (item.isChair) {
        item.chairPhase += 0.02;
        item.el.y += Math.sin(item.chairPhase) * 0.1;
      } else {
        item.phase += item.speed;
        item.el.alpha = 0.4 + Math.abs(Math.sin(item.phase)) * 0.6;
      }
    });
  });
}

// ─── Avatar (top-down character style) ───────────────────────────────────────
function createAvatar(username = 'Guest', colorStr = '#818cf8', isSelf, appTicker) {
  const container = new PIXI.Container();
  const colorHex = parseInt((colorStr || '#818cf8').replace('#', ''), 16);

  // Proximity ring glowing pulse (self only)
  if (isSelf) {
    const ring = new PIXI.Graphics();
    ring.lineStyle(2, 0xffffff, 0.6);
    ring.beginFill(colorHex, 0.15);
    ring.drawCircle(0, 0, PROXIMITY_RADIUS);
    ring.endFill();
    container.addChild(ring);

    let pulseTime = 0;
    appTicker.add(() => {
      pulseTime += 0.05;
      ring.scale.set(1 + Math.sin(pulseTime) * 0.03);
      ring.alpha = 0.8 + Math.sin(pulseTime * 2) * 0.2;
    });
  }

  // Shadow
  const shadow = new PIXI.Graphics();
  shadow.beginFill(0x000000, 0.18);
  shadow.drawEllipse(0, 14, 14, 5);
  shadow.endFill();
  container.addChild(shadow);

  // Body (top-down character)
  // Torso
  const body = new PIXI.Graphics();
  body.beginFill(colorHex, 1);
  body.drawEllipse(0, 6, 10, 8);
  body.endFill();
  container.addChild(body);

  // Head
  const head = new PIXI.Graphics();
  head.beginFill(0xFFCC80, 1); // skin
  head.drawCircle(0, -5, 12);
  head.endFill();
  // Hair
  head.beginFill(colorHex, 0.9);
  head.drawEllipse(0, -12, 9, 6);
  head.endFill();
  // Self indicator ring on head
  if (isSelf) {
    head.lineStyle(2.5, 0xffffff, 1);
    head.drawCircle(0, -5, 13);
  }
  container.addChild(head);

  // Dot on avatar (green = online)
  const dot = new PIXI.Graphics();
  dot.beginFill(0x4ade80, 1);
  dot.lineStyle(1.5, 0xffffff, 1);
  dot.drawCircle(9, -14, 4);
  dot.endFill();
  container.addChild(dot);

  // Name tag (like Gather.town)
  const nameW = Math.max(username.length * 7 + 16, 60);
  const nameBg = new PIXI.Graphics();
  nameBg.beginFill(isSelf ? 0xffffff : 0x1a1a2e, 0.92);
  nameBg.lineStyle(1.5, isSelf ? colorHex : 0x444466, 0.7);
  nameBg.drawRoundedRect(-nameW / 2, -36, nameW, 18, 5);
  nameBg.endFill();
  container.addChild(nameBg);

  const nameText = new PIXI.Text(username, {
    fontFamily: 'Inter, Arial, sans-serif',
    fontSize: 10,
    fontWeight: isSelf ? '700' : '500',
    fill: isSelf ? 0x111111 : 0xffffff,
  });
  nameText.anchor.set(0.5);
  nameText.y = -27;
  container.addChild(nameText);

  return container;
}

// ─── Main hook ────────────────────────────────────────────────────────────────
export function usePixiCanvas({ containerRef, selfUser, otherUsers, zoom = 1, selfPos }) {
  const appRef = useRef(null);
  const worldRef = useRef(null);
  const selfAvatarRef = useRef(null);
  const otherAvatarsRef = useRef(new Map());

  // ── Init ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!containerRef.current || appRef.current) return;
    const containerEl = containerRef.current;
    let initialized = false;
    let roRef = null;
    let rafId = null;

    const buildWorld = (app) => {
      const world = new PIXI.Container();
      // Set pivot to center so zooming centers correctly
      world.pivot.set(WORLD_W / 2, WORLD_H / 2);
      app.stage.addChild(world);
      worldRef.current = world;

      drawTiledFloor(world);
      drawZones(world);
      drawOuterFenceAndTrees(world);
      drawDesksAndAnimate(world, app.ticker);
    };

    const initPixi = (W, H) => {
      if (initialized || appRef.current) return;
      if (W < 10 || H < 10) return;
      initialized = true;
      let app;
      try {
        app = new PIXI.Application({
          width: W,
          height: H,
          antialias: true,
          backgroundColor: 0xe8d5a0,
          resolution: Math.min(window.devicePixelRatio || 1, 2),
          autoDensity: true,
        });
      } catch (e) {
        console.error('PixiJS init failed:', e);
        initialized = false;
        return;
      }
      appRef.current = app;
      
      // Append the Pixi.js auto-generated canvas to our DOM container manually!
      // This totally fixes the React StrictMode unmount race condition bug.
      app.view.style.display = 'block';
      app.view.style.position = 'absolute';
      app.view.style.top = '0';
      app.view.style.left = '0';
      app.view.style.width = '100%';
      app.view.style.height = '100%';
      app.view.style.cursor = 'crosshair';
      containerEl.appendChild(app.view);

      buildWorld(app);

      const onResize = () => {
        const r = containerEl.getBoundingClientRect();
        if (r.width > 10 && r.height > 10 && appRef.current) {
          appRef.current.renderer.resize(r.width, r.height);
        }
      };
      window.addEventListener('resize', onResize);
      containerEl._cleanupResize = () => window.removeEventListener('resize', onResize);
    };

    const r0 = containerEl.getBoundingClientRect();
    if (r0.width > 10 && r0.height > 10) initPixi(r0.width, r0.height);

    roRef = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (!initialized) initPixi(width, height);
        else if (appRef.current) appRef.current.renderer.resize(width, height);
      }
    });
    roRef.observe(containerEl);

    rafId = requestAnimationFrame(() => {
      const r = containerEl.getBoundingClientRect();
      if (!initialized && r.width > 10) initPixi(r.width, r.height);
    });

    return () => {
      if (roRef) roRef.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      if (containerEl._cleanupResize) containerEl._cleanupResize();
      
      try { 
        if (appRef.current) {
           appRef.current.destroy(true, { children: true }); // DESTROY canvas with it
        }
      } catch {}
      
      appRef.current = null;
      worldRef.current = null;
      selfAvatarRef.current = null;
      otherAvatarsRef.current.clear();
    };
  }, []); // eslint-disable-line

  // ── Camera Scaling (Zooming) ─────────────────────────────────────────────
  useEffect(() => {
    if (worldRef.current) {
      worldRef.current.scale.set(zoom);
      // To center the camera during zoom, we offset the position by screen center
      if (appRef.current) {
         worldRef.current.position.set(appRef.current.screen.width / 2, appRef.current.screen.height / 2);
      }
    }
  }, [zoom]);

  // ── Smooth lerp + Ticker logic ──────────────────────────────────────────
  useEffect(() => {
    let ticker = null;
    let intervalId = null;

    const attachLerp = () => {
      if (!appRef.current) {
        intervalId = setTimeout(attachLerp, 200);
        return;
      }
      const lerp = () => {
        // Interpolate others
        for (const [sid, avatar] of otherAvatarsRef.current) {
          const user = (window.__cosmosOtherUsers || []).find(u => u.socketId === sid);
          if (user) {
            avatar.x += (user.x - avatar.x) * 0.15;
            avatar.y += (user.y - avatar.y) * 0.15;
          }
        }
        
        // Float reactions
        if (worldRef.current) {
          const toRemove = [];
          for (const react of worldRef.current.children.filter(c => c.isReaction)) {
            react.y -= 1;
            react.alpha -= 0.015;
            if (react.alpha <= 0) toRemove.push(react);
          }
          toRemove.forEach(c => worldRef.current.removeChild(c));
        }
      };
      ticker = appRef.current.ticker;
      ticker.add(lerp);
    };
    attachLerp();

    return () => {
      if (intervalId) clearTimeout(intervalId);
    };
  }, []);

  useEffect(() => { window.__cosmosOtherUsers = otherUsers; }, [otherUsers]);

  // ── Reaction listener ────────────────────────────────────────────────────
  useEffect(() => {
    const handleReactEvent = (e) => {
      const { socketId, emoji } = e.detail;
      if (!worldRef.current) return;
      
      let targetAvatar = selfAvatarRef.current;
      if (selfUser && socketId !== selfUser.socketId && socketId !== window.__cosmosSelfSocketId) {
        targetAvatar = otherAvatarsRef.current.get(socketId);
      }
      
      if (targetAvatar) {
        const text = new PIXI.Text(emoji, { fontSize: 24 });
        text.x = targetAvatar.x - 12;
        text.y = targetAvatar.y - 40;
        text.isReaction = true;
        worldRef.current.addChild(text);
      }
    };
    window.addEventListener('cosmos:react', handleReactEvent);
    return () => window.removeEventListener('cosmos:react', handleReactEvent);
  }, [selfUser]);

  // ── Self avatar ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!selfUser) return;
    let attempts = 0;
    const tryAdd = () => {
      if (!worldRef.current) {
        if (attempts++ < 30) setTimeout(tryAdd, 100);
        return;
      }
      if (selfAvatarRef.current) {
        try { worldRef.current.removeChild(selfAvatarRef.current); } catch {}
        try { selfAvatarRef.current.destroy({ children: true }); } catch {}
        selfAvatarRef.current = null;
      }
      const avatar = createAvatar(selfUser.username, selfUser.color, true, appRef.current.ticker);
      avatar.x = selfUser.x;
      avatar.y = selfUser.y;
      avatar.zIndex = 100;
      worldRef.current.sortableChildren = true;
      worldRef.current.addChild(avatar);
      selfAvatarRef.current = avatar;
    };
    tryAdd();
  }, [selfUser?.userId]);

  // ── Update self position ──────────────────────────────────────────────────
  const updateSelfPosition = useCallback((x, y) => {
    if (selfAvatarRef.current) {
      selfAvatarRef.current.x = x;
      selfAvatarRef.current.y = y;
    }
  }, []);

  // ── Other users ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!worldRef.current) return;
    const currentIds = new Set(otherUsers.map(u => u.socketId));
    for (const [sid, avatar] of otherAvatarsRef.current) {
      if (!currentIds.has(sid)) {
        try { worldRef.current.removeChild(avatar); } catch {}
        try { avatar.destroy({ children: true }); } catch {}
        otherAvatarsRef.current.delete(sid);
      }
    }
    for (const user of otherUsers) {
      if (!otherAvatarsRef.current.has(user.socketId)) {
        const avatar = createAvatar(user.username, user.color, false, appRef.current?.ticker);
        avatar.x = user.x;
        avatar.y = user.y;
        worldRef.current.addChild(avatar);
        otherAvatarsRef.current.set(user.socketId, avatar);
      }
    }
  }, [otherUsers]);

  return { updateSelfPosition };
}
