/**
 * particleEngine.ts
 * 60fps HTML5 Canvas particle physics engine for the Nephron simulation.
 * Logical coordinate space: 1000 x 560 (matches NephronSimulation SVG viewBox).
 * Zero external dependencies.
 */

import rawExcretionData from '../../data/excretionData.json';
import type {
  ExcretionDataset,
  FocusStageId,
  HealthPresetId,
  SubstanceId,
  SubstanceShape,
} from '../../types/excretion';

const excretionData = rawExcretionData as ExcretionDataset;

export const LOGICAL_WIDTH = 1000;
export const LOGICAL_HEIGHT = 560;

export interface Vec2 {
  x: number;
  y: number;
}

export type ParticleRoute =
  | 'artery'
  | 'glomerulus'
  | 'efferent_bypass'
  | 'bowmans_capsule'
  | 'tubule'
  | 'reabsorbing'
  | 'secreting'
  | 'peritubular_capillaries'
  | 'renal_vein'
  | 'collecting_duct';

export interface Particle {
  id: number;
  substanceId: SubstanceId;
  shape: SubstanceShape;
  color: string;
  radius: number;
  pos: Vec2;
  vel: Vec2;
  route: ParticleRoute;
  /** Progress along a curved/segmented path or local timer */
  t: number;
  /** Random lateral offset within vessel/tubule lumen */
  laneOffset: number;
  /** Brief bounce flash timer when rejected at glomerular pores */
  bounceFlash: number;
  /** Whether this particle is designated to reabsorb (for stochastic water/salt/diabetes) */
  willReabsorb: boolean;
  /** Whether this particle is designated to secrete (urea in capillaries) */
  willSecrete: boolean;
  /** Recent positions for glowing trail when highlighted */
  trail: Vec2[];
}

export interface NephronTelemetry {
  totalParticles: number;
  arteryUrea: number;
  veinUrea: number;
  urineUrea: number;
  urineGlucose: number;
  urineProtein: number;
  reabsorbedGlucoseCount: number;
}

interface SubstanceVisualSpec {
  id: SubstanceId;
  shape: SubstanceShape;
  color: string;
  radius: number;
  canFilterNormal: boolean;
}

const SUBSTANCE_SPECS: Record<SubstanceId, SubstanceVisualSpec> = (() => {
  const map = {} as Record<SubstanceId, SubstanceVisualSpec>;
  for (const s of excretionData.substances) {
    let radius = 5.5;
    if (s.id === 'rbc') radius = 12.5;
    else if (s.id === 'protein') radius = 9.5;
    else if (s.id === 'glucose') radius = 6.8;
    else if (s.id === 'amino_acid') radius = 6.2;
    else if (s.id === 'urea') radius = 5.6;
    else if (s.id === 'salt') radius = 5.0;
    else if (s.id === 'water') radius = 4.6;

    map[s.id] = {
      id: s.id,
      shape: s.shape,
      color: s.color,
      radius,
      canFilterNormal: s.canFilterNormal,
    };
  }
  return map;
})();

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

function quadBezier(p0: Vec2, p1: Vec2, p2: Vec2, t: number): Vec2 {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

/**
 * Particle physics engine driving filtration, reabsorption, and secretion
 * inside the 1000 x 560 nephron vector diagram.
 */
export class ParticleEngine {
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private nextId = 1;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private running = true;
  private speedFactor = 1;
  private healthPreset: HealthPresetId;
  private activeSubstance: SubstanceId | null;
  private focusStage: FocusStageId = 'all';

  // Rolling counters for renal artery vs renal vein & urine telemetry
  private arteryUreaTotal = 0;
  private veinUreaTotal = 0;
  private urineUreaTotal = 0;
  private urineGlucoseTotal = 0;
  private urineProteinTotal = 0;
  private reabsorbedGlucoseTotal = 0;
  private diabetesGlucoseReabsorbBudget = 0;
  private onTelemetry?: (t: NephronTelemetry) => void;
  private telemetryTimer = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    healthPreset: HealthPresetId,
    activeSubstance: SubstanceId | null,
    onTelemetry?: (t: NephronTelemetry) => void
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is not available');
    }
    this.ctx = ctx;
    this.healthPreset = healthPreset;
    this.activeSubstance = activeSubstance;
    this.onTelemetry = onTelemetry;
    this.resetParticles();
  }

  public setHealthPreset(preset: HealthPresetId): void {
    if (this.healthPreset === preset) return;
    this.healthPreset = preset;
    this.resetParticles();
  }

  public setActiveSubstance(substance: SubstanceId | null): void {
    this.activeSubstance = substance;
  }

  public setFocusStage(stage: FocusStageId): void {
    this.focusStage = stage;
  }

  public setRunning(running: boolean): void {
    this.running = running;
  }

  public setSpeed(speed: number): void {
    this.speedFactor = speed;
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const loop = (now: number) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;
      if (this.running) {
        this.update(rawDt * this.speedFactor);
      }
      this.draw();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public resetParticles(): void {
    this.particles = [];
    this.arteryUreaTotal = 0;
    this.veinUreaTotal = 0;
    this.urineUreaTotal = 0;
    this.urineGlucoseTotal = 0;
    this.urineProteinTotal = 0;
    this.reabsorbedGlucoseTotal = 0;
    this.diabetesGlucoseReabsorbBudget = 0;

    // Build initial balanced pool across all 7 substances
    const counts: Record<SubstanceId, number> = {
      rbc: 10,
      protein: 12,
      glucose: this.healthPreset === 'diabetes' ? 24 : 12,
      amino_acid: 10,
      urea: 16,
      salt: 14,
      water: 34,
    };

    (Object.keys(counts) as SubstanceId[]).forEach((subId) => {
      const count = counts[subId];
      for (let i = 0; i < count; i++) {
        const p = this.spawnParticle(subId, Math.random());
        this.particles.push(p);
      }
    });
  }

  private decideReabsorption(subId: SubstanceId): boolean {
    if (subId === 'amino_acid') return true; // 100% reabsorbed
    if (subId === 'glucose') {
      if (this.healthPreset !== 'diabetes') return true; // 100% in normal & proteinuria
      // In diabetes, transporter capacity is exceeded: only ~45% can be reabsorbed
      this.diabetesGlucoseReabsorbBudget = (this.diabetesGlucoseReabsorbBudget + 1) % 9;
      return this.diabetesGlucoseReabsorbBudget < 4;
    }
    if (subId === 'water') {
      // ~99% biologically; visually ~88% cross so a visible stream remains in urine
      return Math.random() < 0.88;
    }
    if (subId === 'salt') {
      // ~95% biologically; visually ~82% cross
      return Math.random() < 0.82;
    }
    return false; // urea, protein, rbc never reabsorbed
  }

  private spawnParticle(subId: SubstanceId, initialProgress = 0): Particle {
    const spec = SUBSTANCE_SPECS[subId];
    const laneOffset = (Math.random() - 0.5) * 18;
    const p: Particle = {
      id: this.nextId++,
      substanceId: subId,
      shape: spec.shape,
      color: spec.color,
      radius: spec.radius,
      pos: { x: 45 + initialProgress * 140, y: 175 + laneOffset },
      vel: { x: 85, y: 0 },
      route: 'artery',
      t: initialProgress,
      laneOffset,
      bounceFlash: 0,
      willReabsorb: this.decideReabsorption(subId),
      willSecrete: subId === 'urea' ? Math.random() < 0.85 : false,
      trail: [],
    };
    return p;
  }

  private recycleParticle(p: Particle): void {
    p.route = 'artery';
    p.t = 0;
    p.laneOffset = (Math.random() - 0.5) * 18;
    p.pos = { x: 42, y: 175 + p.laneOffset };
    p.bounceFlash = 0;
    p.willReabsorb = this.decideReabsorption(p.substanceId);
    p.willSecrete = p.substanceId === 'urea' ? Math.random() < 0.85 : false;
    p.trail = [];
    if (p.substanceId === 'urea') {
      this.arteryUreaTotal += 1;
    }
  }

  private update(dt: number): void {
    for (const p of this.particles) {
      if (p.bounceFlash > 0) {
        p.bounceFlash = Math.max(0, p.bounceFlash - dt * 2.5);
      }

      const prevPos = { x: p.pos.x, y: p.pos.y };

      switch (p.route) {
        case 'artery': {
          p.t += dt * 0.65;
          p.pos.x = lerp(42, 222, Math.min(1, p.t));
          p.pos.y = 175 + p.laneOffset;
          if (p.t >= 1) {
            p.route = 'glomerulus';
            p.t = 0;
          }
          break;
        }

        case 'glomerulus': {
          p.t += dt * 0.85;
          const angle = p.t * Math.PI * 1.1 - Math.PI * 0.55;
          const baseR = 26 + (p.laneOffset % 14);
          p.pos.x = 264 + Math.cos(angle) * baseR;
          p.pos.y = 175 + Math.sin(angle) * (baseR * 0.9);

          if (p.t >= 0.65) {
            const canFilter = this.canPassGlomerulus(p.substanceId);
            if (canFilter) {
              p.route = 'bowmans_capsule';
              p.t = 0;
            } else {
              // Physically bounce off the glomerular pore wall and continue via efferent arteriole
              p.bounceFlash = 1;
              p.route = 'efferent_bypass';
              p.t = 0;
            }
          }
          break;
        }

        case 'efferent_bypass': {
          // Efferent arteriole curves from top-right of glomerulus down to peritubular capillaries (x=435, y=380)
          p.t += dt * 0.45;
          const tClamped = Math.min(1, p.t);
          const p0 = { x: 286, y: 152 + p.laneOffset * 0.4 };
          const p1 = { x: 405, y: 135 };
          const p2 = { x: 435, y: 380 + p.laneOffset };
          p.pos = quadBezier(p0, p1, p2, tClamped);
          if (p.t >= 1) {
            p.route = 'peritubular_capillaries';
            p.t = 0;
          }
          break;
        }

        case 'bowmans_capsule': {
          // Small filtered molecules cross from glomerulus into Bowman's capsule & enter tubule
          p.t += dt * 0.72;
          const tClamped = Math.min(1, p.t);
          const p0 = { x: 295, y: 185 + p.laneOffset * 0.5 };
          const p1 = { x: 345, y: 215 + p.laneOffset * 0.5 };
          const p2 = { x: 410, y: 220 + p.laneOffset };
          p.pos = quadBezier(p0, p1, p2, tClamped);
          if (p.t >= 1) {
            p.route = 'tubule';
            p.t = 0;
          }
          break;
        }

        case 'tubule': {
          // Travel along Renal Tubule from x=410 to x=830 at y=220
          p.t += dt * 0.34;
          const tClamped = Math.min(1, p.t);
          p.pos.x = lerp(410, 830, tClamped);
          p.pos.y = 220 + Math.sin(tClamped * Math.PI * 3) * 8 + p.laneOffset * 0.7;

          // Reabsorption zone: roughly x = 470..620 (t in 0.14..0.50)
          if (p.willReabsorb && p.t >= 0.22 + (Math.abs(p.laneOffset) % 10) * 0.025) {
            p.route = 'reabsorbing';
            p.t = 0;
            if (p.substanceId === 'glucose') {
              this.reabsorbedGlucoseTotal += 1;
            }
          } else if (p.t >= 1) {
            p.route = 'collecting_duct';
            p.t = 0;
            if (p.substanceId === 'urea') this.urineUreaTotal += 1;
            if (p.substanceId === 'glucose') this.urineGlucoseTotal += 1;
            if (p.substanceId === 'protein') this.urineProteinTotal += 1;
          }
          break;
        }

        case 'reabsorbing': {
          // Cross downward from Renal Tubule (y=220) to Peritubular Capillaries (y=380)
          p.t += dt * 0.78;
          const tClamped = Math.min(1, p.t);
          const startX = p.pos.x;
          const targetX = Math.min(640, startX + 18 * dt);
          p.pos.x = lerp(startX, targetX, tClamped);
          p.pos.y = lerp(225, 380 + p.laneOffset * 0.7, tClamped);
          if (p.t >= 1) {
            p.route = 'peritubular_capillaries';
            // Resume along peritubular capillaries proportional to x
            p.t = Math.max(0.15, Math.min(0.85, (p.pos.x - 435) / (825 - 435)));
          }
          break;
        }

        case 'peritubular_capillaries': {
          // Travel along Peritubular Capillaries from x=435 to x=825 at y=380
          p.t += dt * 0.34;
          const tClamped = Math.min(1, p.t);
          p.pos.x = lerp(435, 825, tClamped);
          p.pos.y = 380 + Math.sin(tClamped * Math.PI * 2) * 6 + p.laneOffset * 0.7;

          // Secretion zone: roughly x = 640..760 (t in 0.52..0.82)
          if (p.willSecrete && p.t >= 0.58) {
            p.willSecrete = false;
            p.route = 'secreting';
            p.t = 0;
          } else if (p.t >= 1) {
            p.route = 'renal_vein';
            p.t = 0;
          }
          break;
        }

        case 'secreting': {
          // Urea actively crosses upward from Peritubular Capillaries (y=380) to Renal Tubule (y=220)
          p.t += dt * 0.78;
          const tClamped = Math.min(1, p.t);
          p.pos.x = lerp(p.pos.x, Math.min(790, p.pos.x + 12 * dt), tClamped);
          p.pos.y = lerp(375, 220 + p.laneOffset * 0.6, tClamped);
          if (p.t >= 1) {
            p.route = 'tubule';
            p.t = Math.max(0.7, Math.min(0.92, (p.pos.x - 410) / (830 - 410)));
          }
          break;
        }

        case 'renal_vein': {
          // Clean blood exits through Renal Vein (x=825 -> 965, y=380)
          p.t += dt * 0.7;
          p.pos.x = lerp(825, 965, Math.min(1, p.t));
          p.pos.y = 380 + p.laneOffset * 0.7;
          if (p.t >= 1) {
            if (p.substanceId === 'urea') this.veinUreaTotal += 1;
            this.recycleParticle(p);
          }
          break;
        }

        case 'collecting_duct': {
          // Curve into Collecting Duct and descend to urine exit (x=895, y=240 -> 515)
          p.t += dt * 0.48;
          const tClamped = Math.min(1, p.t);
          if (tClamped < 0.28) {
            const localT = tClamped / 0.28;
            p.pos = quadBezier(
              { x: 830, y: 220 + p.laneOffset * 0.5 },
              { x: 895, y: 220 },
              { x: 895 + p.laneOffset * 0.5, y: 280 },
              localT
            );
          } else {
            const localT = (tClamped - 0.28) / 0.72;
            p.pos.x = 895 + p.laneOffset * 0.5;
            p.pos.y = lerp(280, 520, localT);
          }
          if (p.t >= 1) {
            this.recycleParticle(p);
          }
          break;
        }
      }

      p.vel = { x: p.pos.x - prevPos.x, y: p.pos.y - prevPos.y };

      // Record trail when substance is highlighted
      if (this.activeSubstance === p.substanceId) {
        p.trail.push({ x: p.pos.x, y: p.pos.y });
        if (p.trail.length > 10) p.trail.shift();
      } else if (p.trail.length > 0) {
        p.trail = [];
      }
    }

    this.telemetryTimer += dt;
    if (this.telemetryTimer >= 0.25 && this.onTelemetry) {
      this.telemetryTimer = 0;
      this.onTelemetry(this.getTelemetry());
    }
  }

  private canPassGlomerulus(subId: SubstanceId): boolean {
    if (SUBSTANCE_SPECS[subId].canFilterNormal) {
      // Urea: ~82% filters at glomerulus, leaving ~18% in efferent blood to demonstrate secretion!
      if (subId === 'urea') return Math.random() < 0.82;
      return true;
    }
    if (this.healthPreset === 'proteinuria' && subId === 'protein') {
      // Damaged glomerular pores allow ~40% of proteins to leak into filtrate
      return Math.random() < 0.4;
    }
    return false;
  }

  public getTelemetry(): NephronTelemetry {
    return {
      totalParticles: this.particles.length,
      arteryUrea: this.arteryUreaTotal,
      veinUrea: this.veinUreaTotal,
      urineUrea: this.urineUreaTotal,
      urineGlucose: this.urineGlucoseTotal,
      urineProtein: this.urineProteinTotal,
      reabsorbedGlucoseCount: this.reabsorbedGlucoseTotal,
    };
  }

  private draw(): void {
    const ctx = this.ctx;
    const dpr = window.devicePixelRatio || 1;
    const cssWidth = this.canvas.width / dpr;
    const cssHeight = this.canvas.height / dpr;
    if (cssWidth <= 0 || cssHeight <= 0) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    // Map 1000 x 560 logical coordinates onto the canvas
    const scaleX = cssWidth / LOGICAL_WIDTH;
    const scaleY = cssHeight / LOGICAL_HEIGHT;
    ctx.scale(scaleX, scaleY);

    // Draw non-highlighted particles first, then highlighted particles on top
    const ordered = this.activeSubstance
      ? [
          ...this.particles.filter((p) => p.substanceId !== this.activeSubstance),
          ...this.particles.filter((p) => p.substanceId === this.activeSubstance),
        ]
      : this.particles;

    for (const p of ordered) {
      const isHighlighted = !this.activeSubstance || p.substanceId === this.activeSubstance;
      const stageDimmed = this.isStageDimmed(p);

      // Draw glowing trail for highlighted substance
      if (this.activeSubstance === p.substanceId && p.trail.length > 1) {
        ctx.save();
        for (let i = 1; i < p.trail.length; i++) {
          const alpha = (i / p.trail.length) * 0.45;
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = p.radius * 0.85;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
          ctx.lineTo(p.trail[i].x, p.trail[i].y);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = !isHighlighted ? 0.16 : stageDimmed ? 0.35 : 0.96;

      if (this.activeSubstance === p.substanceId) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
      }

      // Draw bounce ring if particle just bounced off glomerular pores
      if (p.bounceFlash > 0 && isHighlighted) {
        ctx.save();
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 2;
        ctx.globalAlpha = p.bounceFlash * 0.9;
        ctx.beginPath();
        ctx.arc(p.pos.x, p.pos.y, p.radius + (1 - p.bounceFlash) * 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      this.drawSubstanceShape(ctx, p);
      ctx.restore();
    }

    ctx.restore();
  }

  private isStageDimmed(p: Particle): boolean {
    if (this.focusStage === 'all') return false;
    if (this.focusStage === 'filtration') {
      return !['artery', 'glomerulus', 'bowmans_capsule', 'efferent_bypass'].includes(p.route);
    }
    if (this.focusStage === 'reabsorption') {
      return !['tubule', 'reabsorbing', 'peritubular_capillaries'].includes(p.route);
    }
    if (this.focusStage === 'secretion') {
      return !['peritubular_capillaries', 'secreting', 'tubule', 'renal_vein', 'collecting_duct'].includes(p.route);
    }
    return false;
  }

  private drawSubstanceShape(ctx: CanvasRenderingContext2D, p: Particle): void {
    const { x, y } = p.pos;
    const r = p.radius;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
    ctx.lineWidth = 1.2;

    switch (p.shape) {
      case 'disc': {
        // Red blood cell biconcave disc
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(x, y, r * 0.45, r * 0.3, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#fda4af';
        ctx.globalAlpha *= 0.6;
        ctx.fill();
        break;
      }
      case 'polygon': {
        // Large purple 7-sided plasma protein
        this.drawRegularPolygon(ctx, x, y, r, 7, 0.2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'hexagon': {
        // Orange hexagon (glucose)
        this.drawRegularPolygon(ctx, x, y, r, 6, 0);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'pentagon': {
        // Cyan pentagon (amino acid)
        this.drawRegularPolygon(ctx, x, y, r, 5, -Math.PI / 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'triangle': {
        // Yellow triangle (urea)
        this.drawRegularPolygon(ctx, x, y, r * 1.1, 3, -Math.PI / 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'diamond': {
        // Green diamond (mineral salts)
        ctx.beginPath();
        ctx.moveTo(x, y - r * 1.15);
        ctx.lineTo(x + r * 0.9, y);
        ctx.lineTo(x, y + r * 1.15);
        ctx.lineTo(x - r * 0.9, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'droplet': {
        // Blue water droplet
        ctx.beginPath();
        ctx.moveTo(x, y - r * 1.25);
        ctx.bezierCurveTo(x + r * 0.95, y - r * 0.1, x + r * 0.95, y + r * 0.95, x, y + r * 0.95);
        ctx.bezierCurveTo(x - r * 0.95, y + r * 0.95, x - r * 0.95, y - r * 0.1, x, y - r * 1.25);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
    }
  }

  private drawRegularPolygon(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    sides: number,
    rotation: number
  ): void {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const a = rotation + (i * Math.PI * 2) / sides;
      const px = cx + Math.cos(a) * radius;
      const py = cy + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
}
