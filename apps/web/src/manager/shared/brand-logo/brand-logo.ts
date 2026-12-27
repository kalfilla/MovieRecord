import {
  ChangeDetectionStrategy,
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  GLITCH_CHARS,
  GLITCH_TIMINGS,
  HydratedLogo,
  LOGO_GLITCH_EFFECTS,
  LogoGlitchEffect,
  LogoGlitchId,
  ROOT_GLITCH_CLASSES,
  SCRAMBLE_GLYPHS,
  TARGET_GLITCH_CLASSES,
  ZALGO_MARKS,
  fetchBrandLogoSvg,
  findLogoGlitchById,
  hydrateBrandLogoSvg,
  pickRandomItems,
} from './brand-logo.effects';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-brand-logo',
  templateUrl: './brand-logo.html',
  styleUrl: './brand-logo.scss',
  encapsulation: ViewEncapsulation.None,
})
export class BrandLogo implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostRef = viewChild.required<ElementRef<HTMLElement>>('stage');

  readonly autoPlay = input(true);
  readonly size = input<'header' | 'hero'>('header');

  readonly activeEffect = signal<LogoGlitchId | null>(null);
  readonly activeEffectChange = output<LogoGlitchId | null>();

  private hydrated: HydratedLogo | null = null;
  private destroyed = false;
  private activeTimers: number[] = [];
  private nextCycleTimer: number | null = null;
  private isRunning = false;
  private activeRunId = 0;
  private effectQueue: LogoGlitchEffect[] = [];
  private pendingEffectId: LogoGlitchId | 'random' | null = null;
  private motionPreference: MediaQueryList | null = null;

  constructor() {
    effect(() => {
      const enabled = this.autoPlay();
      if (!enabled) {
        this.clearNextCycle();
      } else if (this.hydrated && !this.isRunning && !this.destroyed) {
        this.scheduleNext(1800 + Math.random() * 2000);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.clearNextCycle();
      this.stop();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', this.onVisibilityChange);
      }
      this.motionPreference?.removeEventListener('change', this.onMotionChange);
    });
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') {
      return;
    }

    this.motionPreference =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.motionPreference?.addEventListener('change', this.onMotionChange);

    const container = this.hostRef().nativeElement;

    void fetchBrandLogoSvg()
      .then((rawSvg) => {
        if (this.destroyed) {
          return;
        }
        this.hydrated = hydrateBrandLogoSvg(container, rawSvg);
        if (this.pendingEffectId) {
          const next = this.pendingEffectId;
          this.pendingEffectId = null;
          this.trigger(next);
        } else if (this.autoPlay()) {
          this.scheduleNext(1800 + Math.random() * 2500);
        }
      })
      .catch(() => {
        // Keep the static <img> fallback visible if SVG cannot be loaded.
      });
  }

  trigger(id?: LogoGlitchId | 'random'): void {
    if (!this.hydrated) {
      this.pendingEffectId = id ?? 'random';
      return;
    }
    const targetEffect = !id || id === 'random' ? this.dequeueNext() : findLogoGlitchById(id);
    if (targetEffect) {
      this.runEffect(targetEffect);
    }
  }

  stop(): void {
    this.activeRunId += 1;
    this.clearActiveTimers();
    this.resetVisuals();
    this.isRunning = false;
    this.setActiveEffect(null);
  }

  private readonly onVisibilityChange = (): void => {
    if (document.visibilityState !== 'visible' && this.isRunning) {
      this.stop();
      this.scheduleNext();
    }
  };

  private readonly onMotionChange = (): void => {
    if (this.motionPreference?.matches && this.isRunning) {
      this.stop();
    }
  };

  private setActiveEffect(id: LogoGlitchId | null): void {
    this.activeEffect.set(id);
    this.activeEffectChange.emit(id);
  }

  private scheduleActive(callback: () => void, delayMs: number): void {
    const timerId = window.setTimeout(() => {
      const idx = this.activeTimers.indexOf(timerId);
      if (idx !== -1) {
        this.activeTimers.splice(idx, 1);
      }
      if (!this.destroyed) {
        callback();
      }
    }, delayMs);
    this.activeTimers.push(timerId);
  }

  private clearActiveTimers(): void {
    for (const id of this.activeTimers) {
      window.clearTimeout(id);
    }
    this.activeTimers = [];
  }

  private clearNextCycle(): void {
    if (this.nextCycleTimer !== null) {
      window.clearTimeout(this.nextCycleTimer);
      this.nextCycleTimer = null;
    }
  }

  private resetVisuals(): void {
    const container = this.hostRef().nativeElement;
    for (const cls of ROOT_GLITCH_CLASSES) {
      container.classList.remove(cls);
    }
    if (!this.hydrated) {
      return;
    }
    for (const el of this.hydrated.allTargets) {
      for (const cls of TARGET_GLITCH_CLASSES) {
        el.classList.remove(cls);
      }
    }
    for (const entry of this.hydrated.pixelEntries) {
      entry.rect.classList.remove('is-active');
      entry.el.classList.remove('is-pixel-block');
    }
    for (const slot of this.hydrated.textSlots) {
      slot.textEl.textContent = '';
      slot.textEl.classList.remove('is-active', 'is-scrambling', 'is-binary', 'is-zalgo');
      slot.owner.classList.remove('is-slot-hidden');
    }
    void container.offsetWidth;
  }

  private refillQueue(): LogoGlitchEffect[] {
    const list = [...LOGO_GLITCH_EFFECTS];
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const a = list[i];
      const b = list[j];
      if (a && b) {
        list[i] = b;
        list[j] = a;
      }
    }
    return list;
  }

  private dequeueNext(): LogoGlitchEffect {
    if (this.effectQueue.length === 0) {
      this.effectQueue = this.refillQueue();
    }
    return this.effectQueue.shift() ?? LOGO_GLITCH_EFFECTS[0]!;
  }

  private scheduleNext(delayMs?: number): void {
    this.clearNextCycle();
    if (!this.autoPlay() || this.destroyed || typeof window === 'undefined') {
      return;
    }
    const delay = typeof delayMs === 'number' ? delayMs : 5500 + Math.random() * 4500;
    this.nextCycleTimer = window.setTimeout(() => {
      this.nextCycleTimer = null;
      if (
        this.destroyed ||
        !this.autoPlay() ||
        this.isRunning ||
        document.visibilityState !== 'visible' ||
        this.motionPreference?.matches
      ) {
        this.scheduleNext();
        return;
      }
      this.runEffect(this.dequeueNext());
    }, delay);
  }

  private syncOwnerHidden(): void {
    if (!this.hydrated) {
      return;
    }
    const hiddenMap = new Map<SVGElement, boolean>();
    for (const slot of this.hydrated.textSlots) {
      if (slot.textEl.classList.contains('is-active')) {
        hiddenMap.set(slot.owner, true);
      }
    }
    for (const slot of this.hydrated.textSlots) {
      slot.owner.classList.toggle('is-slot-hidden', hiddenMap.get(slot.owner) === true);
    }
  }

  private runMirrorSequence(sequence: number[], done: () => void): void {
    const targets = this.hydrated?.flipTargets ?? [];
    if (targets.length === 0 || sequence.length === 0) {
      done();
      return;
    }
    const counts = targets.map(() => 0);
    const stepAt = (stepIndex: number): void => {
      const charIndex = sequence[stepIndex];
      const el = charIndex !== undefined ? targets[charIndex] : undefined;
      const isLast = stepIndex + 1 >= sequence.length;
      if (!el || charIndex === undefined) {
        done();
        return;
      }
      counts[charIndex] = (counts[charIndex] ?? 0) + 1;
      el.classList.add('is-mirrored');
      this.scheduleActive(() => {
        counts[charIndex] = (counts[charIndex] ?? 1) - 1;
        if ((counts[charIndex] ?? 0) <= 0) {
          el.classList.remove('is-mirrored');
        }
        if (isLast) {
          for (const target of targets) {
            target.classList.remove('is-mirrored');
          }
          done();
        }
      }, GLITCH_TIMINGS.mirrorWaveHoldMs);

      if (!isLast) {
        this.scheduleActive(() => stepAt(stepIndex + 1), GLITCH_TIMINGS.mirrorWaveStepMs);
      }
    };
    stepAt(0);
  }

  private runEffect(effectItem: LogoGlitchEffect): void {
    if (!this.hydrated || this.destroyed) {
      return;
    }
    this.clearNextCycle();
    this.stop();

    const runId = this.activeRunId;
    this.isRunning = true;
    this.setActiveEffect(effectItem.id);

    const finish = (): void => {
      if (this.destroyed || runId !== this.activeRunId) {
        return;
      }
      this.clearActiveTimers();
      this.resetVisuals();
      this.isRunning = false;
      this.setActiveEffect(null);
      this.scheduleNext();
    };

    this.executeEffect(effectItem.id, finish);
  }

  private executeEffect(id: LogoGlitchId, done: () => void): void {
    const logo = this.hydrated;
    if (!logo) {
      done();
      return;
    }
    const container = this.hostRef().nativeElement;

    switch (id) {
      case 'character-swap': {
        if (logo.textSlots.length === 0) return done();
        const picked = pickRandomItems(logo.textSlots, Math.random() < 0.35 ? 2 : 1);
        for (const slot of picked) {
          slot.textEl.textContent =
            GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)] ?? '#';
          slot.textEl.classList.add('is-active');
        }
        this.syncOwnerHidden();
        container.classList.add('is-glitching');
        this.scheduleActive(() => {
          for (const slot of picked) {
            slot.textEl.textContent = '';
            slot.textEl.classList.remove('is-active');
          }
          this.syncOwnerHidden();
          container.classList.remove('is-glitching');
          done();
        }, GLITCH_TIMINGS.characterSwapDurationMs);
        break;
      }

      case 'sequential-flip': {
        const targets = logo.flipTargets;
        if (targets.length === 0) return done();
        const step = (idx: number): void => {
          targets[idx]?.classList.add('is-flipped');
          if (idx + 1 < targets.length) {
            this.scheduleActive(() => step(idx + 1), GLITCH_TIMINGS.flipStepDelayMs);
            return;
          }
          this.scheduleActive(() => {
            for (const el of targets) {
              el.classList.remove('is-flipped');
            }
            container.classList.add('is-glitching');
            this.scheduleActive(() => {
              container.classList.remove('is-glitching');
              done();
            }, GLITCH_TIMINGS.resetGlitchMs);
          }, GLITCH_TIMINGS.flipHoldMs);
        };
        step(0);
        break;
      }

      case 'single-flip': {
        const target = logo.flipTargets[Math.floor(Math.random() * logo.flipTargets.length)];
        if (!target) return done();
        target.classList.add('is-flipped');
        this.scheduleActive(() => {
          target.classList.remove('is-flipped');
          container.classList.add('is-glitching');
          this.scheduleActive(() => {
            container.classList.remove('is-glitching');
            done();
          }, GLITCH_TIMINGS.resetGlitchMs);
        }, GLITCH_TIMINGS.singleFlipHoldMs);
        break;
      }

      case 'text-scramble': {
        if (logo.textSlots.length === 0) return done();
        const queue = logo.textSlots.map((slot) => {
          const startFrame = Math.floor(Math.random() * 4);
          const endFrame = Math.min(
            GLITCH_TIMINGS.scrambleTotalFrames - 1,
            startFrame + 6 + Math.floor(Math.random() * 6),
          );
          return { slot, startFrame, endFrame };
        });
        const runFrame = (frame: number): void => {
          for (const entry of queue) {
            if (frame >= entry.endFrame) {
              entry.slot.textEl.textContent = '';
              entry.slot.textEl.classList.remove('is-active', 'is-scrambling');
            } else if (frame >= entry.startFrame) {
              entry.slot.textEl.textContent =
                SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)] ?? '#';
              entry.slot.textEl.classList.add('is-active', 'is-scrambling');
            }
          }
          this.syncOwnerHidden();
          if (frame >= GLITCH_TIMINGS.scrambleTotalFrames) {
            done();
            return;
          }
          this.scheduleActive(() => runFrame(frame + 1), GLITCH_TIMINGS.scrambleFrameMs);
        };
        runFrame(0);
        break;
      }

      case 'rgb-split':
        container.classList.add('is-glitch-rgb');
        this.scheduleActive(() => {
          container.classList.remove('is-glitch-rgb');
          done();
        }, GLITCH_TIMINGS.rgbSplitDurationMs);
        break;

      case 'vhs-skew':
        container.classList.add('is-glitch-vhs');
        this.scheduleActive(() => {
          container.classList.remove('is-glitch-vhs');
          done();
        }, GLITCH_TIMINGS.vhsSkewDurationMs);
        break;

      case 'crt-flicker': {
        const targets = logo.flipTargets;
        const clearDim = (): void => {
          for (const el of targets) el.classList.remove('is-dimmed');
        };
        container.classList.add('is-glitch-flicker');
        for (const el of pickRandomItems(targets, 3)) el.classList.add('is-dimmed');
        this.scheduleActive(() => {
          clearDim();
          for (const el of pickRandomItems(targets, 2)) el.classList.add('is-dimmed');
          this.scheduleActive(() => {
            clearDim();
            container.classList.remove('is-glitch-flicker');
            done();
          }, GLITCH_TIMINGS.crtFlickerDurationMs - GLITCH_TIMINGS.crtFlickerSwapMs);
        }, GLITCH_TIMINGS.crtFlickerSwapMs);
        break;
      }

      case 'slice-tear': {
        const targets = logo.flipTargets;
        const clearShifts = (): void => {
          for (const el of targets) el.classList.remove('is-shifted-up', 'is-shifted-down');
        };
        const applyBurst = (idx: number): void => {
          clearShifts();
          if (idx >= GLITCH_TIMINGS.sliceBurstCount) {
            container.classList.remove('is-glitch-slice');
            done();
            return;
          }
          for (const el of pickRandomItems(targets, 3)) {
            el.classList.add(Math.random() < 0.5 ? 'is-shifted-up' : 'is-shifted-down');
          }
          this.scheduleActive(() => applyBurst(idx + 1), GLITCH_TIMINGS.sliceBurstMs);
        };
        container.classList.add('is-glitch-slice');
        applyBurst(0);
        break;
      }

      case 'mirror-wave':
        this.runMirrorSequence(
          Array.from({ length: logo.flipTargets.length }, (_, idx) => idx),
          done,
        );
        break;

      case 'double-mirror-wave': {
        const len = logo.flipTargets.length;
        if (len <= 1) {
          this.runMirrorSequence(len === 1 ? [0, 0] : [], done);
          break;
        }
        const seq: number[] = [];
        for (let i = 0; i < len; i += 1) seq.push(i);
        for (let j = len - 2; j >= 0; j -= 1) seq.push(j);
        this.runMirrorSequence(seq, done);
        break;
      }

      case 'crt-scanlines':
        container.classList.add('is-glitch-crt-scan');
        this.scheduleActive(() => {
          container.classList.remove('is-glitch-crt-scan');
          done();
        }, GLITCH_TIMINGS.crtScanlinesDurationMs);
        break;

      case 'crt-turnoff':
        container.classList.add('is-glitch-crt-turnoff');
        this.scheduleActive(() => {
          container.classList.remove('is-glitch-crt-turnoff');
          done();
        }, GLITCH_TIMINGS.crtTurnoffDurationMs);
        break;

      case 'crt-degauss': {
        const targets = logo.flipTargets;
        const clearWobble = (): void => {
          for (const el of targets) el.classList.remove('is-degauss-up', 'is-degauss-down');
        };
        const applyWobble = (invert: boolean): void => {
          clearWobble();
          targets.forEach((el, idx) => {
            const useUp = (idx % 2 === 0) !== invert;
            el.classList.add(useUp ? 'is-degauss-up' : 'is-degauss-down');
          });
        };
        container.classList.add('is-glitch-crt-degauss');
        applyWobble(false);
        this.scheduleActive(() => {
          applyWobble(true);
          this.scheduleActive(() => {
            clearWobble();
            this.scheduleActive(
              () => {
                container.classList.remove('is-glitch-crt-degauss');
                done();
              },
              GLITCH_TIMINGS.crtDegaussDurationMs - GLITCH_TIMINGS.crtDegaussFlipMs * 2,
            );
          }, GLITCH_TIMINGS.crtDegaussFlipMs);
        }, GLITCH_TIMINGS.crtDegaussFlipMs);
        break;
      }

      case 'binary-pulse': {
        const slots = logo.textSlots;
        if (slots.length === 0) return done();
        const recoverAt = (idx: number): void => {
          const slot = slots[idx];
          if (slot) {
            slot.textEl.textContent = '';
            slot.textEl.classList.remove('is-active', 'is-binary');
          }
          this.syncOwnerHidden();
          if (idx + 1 < slots.length) {
            this.scheduleActive(() => recoverAt(idx + 1), GLITCH_TIMINGS.binaryRecoverStepMs);
            return;
          }
          done();
        };
        const runScramble = (frame: number): void => {
          for (const slot of slots) {
            slot.textEl.textContent = Math.random() < 0.5 ? '0' : '1';
            slot.textEl.classList.add('is-active', 'is-binary');
          }
          this.syncOwnerHidden();
          if (frame + 1 < GLITCH_TIMINGS.binaryScrambleFrames) {
            this.scheduleActive(() => runScramble(frame + 1), GLITCH_TIMINGS.binaryFrameMs);
            return;
          }
          this.scheduleActive(() => recoverAt(0), GLITCH_TIMINGS.binaryFrameMs);
        };
        runScramble(0);
        break;
      }

      case 'zalgo-corrupt': {
        const slots = logo.textSlots;
        if (slots.length === 0) return done();
        let active: typeof slots = [];
        const restore = (): void => {
          for (const slot of active) {
            slot.textEl.textContent = '';
            slot.textEl.classList.remove('is-active', 'is-zalgo');
          }
          active = [];
          this.syncOwnerHidden();
        };
        const applyBurst = (idx: number): void => {
          restore();
          if (idx >= GLITCH_TIMINGS.zalgoBurstCount) {
            container.classList.remove('is-glitching');
            done();
            return;
          }
          active = pickRandomItems(slots, 3);
          for (const slot of active) {
            const count = 2 + Math.floor(Math.random() * 2);
            let text = slot.fallbackChar;
            for (let m = 0; m < count; m += 1) {
              text += ZALGO_MARKS[Math.floor(Math.random() * ZALGO_MARKS.length)] ?? '';
            }
            slot.textEl.textContent = text;
            slot.textEl.classList.add('is-active', 'is-zalgo');
          }
          this.syncOwnerHidden();
          this.scheduleActive(() => applyBurst(idx + 1), GLITCH_TIMINGS.zalgoBurstMs);
        };
        container.classList.add('is-glitching');
        applyBurst(0);
        break;
      }

      case 'hologram-drift':
        container.classList.add('is-glitch-hologram');
        this.scheduleActive(() => {
          container.classList.remove('is-glitch-hologram');
          done();
        }, GLITCH_TIMINGS.hologramDurationMs);
        break;

      case 'neon-buzz': {
        const picked = pickRandomItems(logo.allTargets, 2);
        const clearTargets = (): void => {
          for (const el of picked) el.classList.remove('is-neon-dead', 'is-neon-hot');
        };
        const stepBuzz = (stepIndex: number): void => {
          clearTargets();
          if (stepIndex >= GLITCH_TIMINGS.neonBuzzSteps) {
            container.classList.remove('is-glitch-neon');
            done();
            return;
          }
          const mode = stepIndex % 3;
          if (mode === 0) {
            for (const el of picked) el.classList.add('is-neon-dead');
          } else if (mode === 1) {
            for (const el of picked) el.classList.add('is-neon-hot');
          }
          this.scheduleActive(() => stepBuzz(stepIndex + 1), GLITCH_TIMINGS.neonBuzzStepMs);
        };
        container.classList.add('is-glitch-neon');
        stepBuzz(0);
        break;
      }

      case 'inverted-strobe':
        container.classList.add('is-glitch-invert');
        this.scheduleActive(() => {
          container.classList.remove('is-glitch-invert');
          done();
        }, GLITCH_TIMINGS.invertStrobeDurationMs);
        break;

      case 'ghost-echo':
        container.classList.add('is-glitch-echo');
        this.scheduleActive(() => {
          container.classList.remove('is-glitch-echo');
          done();
        }, GLITCH_TIMINGS.ghostEchoDurationMs);
        break;

      case 'pixel-block': {
        const pool = logo.pixelEntries;
        const clearBlocks = (): void => {
          for (const entry of pool) {
            entry.rect.classList.remove('is-active');
            entry.el.classList.remove('is-pixel-block');
          }
        };
        const stepBlock = (stepIndex: number): void => {
          clearBlocks();
          if (stepIndex >= GLITCH_TIMINGS.pixelBlockSteps) {
            container.classList.remove('is-glitch-pixel');
            done();
            return;
          }
          for (const entry of pickRandomItems(pool, 2)) {
            entry.rect.classList.add('is-active');
            entry.el.classList.add('is-pixel-block');
          }
          this.scheduleActive(() => stepBlock(stepIndex + 1), GLITCH_TIMINGS.pixelBlockStepMs);
        };
        container.classList.add('is-glitch-pixel');
        stepBlock(0);
        break;
      }
    }
  }
}
