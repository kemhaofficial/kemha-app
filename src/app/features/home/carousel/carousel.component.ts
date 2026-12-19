// ==========================================
// KEMHA - Carousel Component
// Auto-playing hero carousel with swipe gestures & GSAP transitions
// ==========================================

import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { gsap } from 'gsap';
import { DeviceService } from '../../../core/services/device.service';

export interface CarouselSlide {
  title: string;
  subtitle?: string;
  ctaText?: string;
  ctaLink?: string;
  /** CSS background (gradient or url) — falls back to theme gradient */
  background?: string;
  /** Optional image URL rendered above the background */
  imageUrl?: string;
}

@Component({
  selector: 'app-carousel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="carousel"
      aria-roledescription="carousel"
      aria-label="Featured slides"
      (pointerenter)="pause()"
      (pointerleave)="resume()"
    >
      <div
        #viewport
        class="carousel__viewport"
        (pointerdown)="onPointerDown($event)"
        (pointerup)="onPointerUp($event)"
        (pointercancel)="onPointerCancel()"
      >
        <div #track class="carousel__track">
          @for (slide of slides(); track $index) {
            <div
              class="carousel__slide"
              [class.carousel__slide--active]="$index === currentIndex()"
              [style.background]="slide.background ?? defaultBackground"
              role="group"
              aria-roledescription="slide"
              [attr.aria-label]="(slideIndex($index)) + ' of ' + slides().length"
            >
              @if (slide.imageUrl) {
                <img
                  class="carousel__image"
                  [src]="slide.imageUrl"
                  [alt]="slide.title"
                  loading="lazy"
                />
              }
              <div class="carousel__overlay"></div>

              <div class="carousel__content">
                <h2 class="carousel__title">{{ slide.title }}</h2>
                @if (slide.subtitle) {
                  <p class="carousel__subtitle">{{ slide.subtitle }}</p>
                }
                @if (slide.ctaText && slide.ctaLink) {
                  <a class="carousel__cta" [href]="slide.ctaLink">{{ slide.ctaText }}</a>
                }
              </div>
            </div>
          }
        </div>
      </div>

      @if (slides().length > 1) {
        <button
          type="button"
          class="carousel__arrow carousel__arrow--prev"
          aria-label="Previous slide"
          (click)="goTo(currentIndex() - 1)"
        >
          ‹
        </button>
        <button
          type="button"
          class="carousel__arrow carousel__arrow--next"
          aria-label="Next slide"
          (click)="goTo(currentIndex() + 1)"
        >
          ›
        </button>

        <div class="carousel__dots">
          @for (slide of slides(); track $index) {
            <button
              type="button"
              class="carousel__dot"
              [class.carousel__dot--active]="$index === currentIndex()"
              [attr.aria-label]="'Go to slide ' + ($index + 1)"
              (click)="goTo($index)"
            ></button>
          }
        </div>
      }
    </section>
  `,
  styles: `
    .carousel {
      position: relative;
      width: 100%;
      overflow: hidden;
    }

    .carousel__viewport {
      position: relative;
      width: 100%;
      height: clamp(380px, 60vh, 560px);
      touch-action: pan-y;
      cursor: grab;
      user-select: none;
    }
    .carousel__viewport:active {
      cursor: grabbing;
    }

    .carousel__track {
      display: flex;
      height: 100%;
      will-change: transform;
    }

    .carousel__slide {
      position: relative;
      flex: 0 0 100%;
      height: 100%;
      background-size: cover;
      background-position: center;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .carousel__image {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .carousel__overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        180deg,
        rgba(15, 15, 35, 0.55) 0%,
        rgba(15, 15, 35, 0.35) 50%,
        rgba(15, 15, 35, 0.75) 100%
      );
    }

    .carousel__content {
      position: relative;
      z-index: 1;
      text-align: center;
      padding: 0 24px;
      max-width: 720px;
      color: var(--kemha-text-primary);
    }

    .carousel__title {
      font-size: clamp(28px, 5vw, 52px);
      font-weight: 700;
      margin-bottom: 16px;
      text-shadow: 0 2px 12px rgba(0, 0, 0, 0.4);
    }

    .carousel__subtitle {
      font-size: clamp(15px, 2vw, 19px);
      color: var(--kemha-text-secondary);
      margin-bottom: 28px;
      text-shadow: 0 1px 6px rgba(0, 0, 0, 0.4);
    }

    .carousel__cta {
      display: inline-block;
      padding: 13px 32px;
      font-size: 15px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border-radius: var(--kemha-radius-full);
      text-decoration: none;
      transition: background var(--kemha-transition-fast),
        transform var(--kemha-transition-fast);
    }
    .carousel__cta:hover {
      background: var(--kemha-primary-light);
      transform: translateY(-2px);
    }

    .carousel__arrow {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      z-index: 2;
      width: 46px;
      height: 46px;
      font-size: 26px;
      line-height: 1;
      color: var(--kemha-text-primary);
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid var(--kemha-border-light);
      border-radius: 50%;
      cursor: pointer;
      backdrop-filter: blur(6px);
      transition: background var(--kemha-transition-fast);
    }
    .carousel__arrow:hover {
      background: rgba(255, 255, 255, 0.22);
    }
    .carousel__arrow--prev { left: 20px; }
    .carousel__arrow--next { right: 20px; }

    .carousel__dots {
      position: absolute;
      bottom: 22px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2;
      display: flex;
      gap: 8px;
    }

    .carousel__dot {
      width: 10px;
      height: 10px;
      padding: 0;
      border: none;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.4);
      cursor: pointer;
      transition: background var(--kemha-transition-fast),
        transform var(--kemha-transition-fast);
    }
    .carousel__dot--active {
      background: var(--kemha-accent-light);
      transform: scale(1.25);
    }

    @media (max-width: 640px) {
      .carousel__arrow { display: none; }
      .carousel__viewport { height: clamp(320px, 55vh, 440px); }
    }
  `,
})
export class CarouselComponent implements AfterViewInit, OnDestroy {
  private readonly deviceService = inject(DeviceService);

  readonly slides = input.required<CarouselSlide[]>();
  readonly autoplayMs = input(5000);

  protected readonly currentIndex = signal(0);
  protected readonly isPlaying = signal(true);

  protected readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  protected readonly viewport = viewChild<ElementRef<HTMLElement>>('viewport');

  protected readonly defaultBackground =
    'linear-gradient(135deg, #3b0d6b 0%, #6b21a8 50%, #1a1a2e 100%)';

  private autoplayId: ReturnType<typeof setInterval> | null = null;
  private pointerStartX = 0;
  private pointerActive = false;

  ngAfterViewInit(): void {
    if (!this.deviceService.isBrowser()) {
      return;
    }
    if (this.slides().length > 1) {
      this.startAutoplay();
    }
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
  }

  // ==========================================
  // Navigation
  // ==========================================

  protected goTo(index: number): void {
    const count = this.slides().length;
    if (count === 0) {
      return;
    }
    const next = ((index % count) + count) % count;
    this.currentIndex.set(next);
    this.animateTo(next);
  }

  protected next(): void {
    this.goTo(this.currentIndex() + 1);
  }

  protected prev(): void {
    this.goTo(this.currentIndex() - 1);
  }

  protected slideIndex(i: number): number {
    return i + 1;
  }

  private animateTo(index: number): void {
    const track = this.track().nativeElement;
    const viewport = this.viewport()?.nativeElement;
    if (!viewport) {
      return;
    }
    const distance = viewport.clientWidth * index;
    const duration = this.deviceService.prefersReducedMotion() ? 0 : 0.6;

    gsap.to(track, {
      x: -distance,
      duration,
      ease: 'power2.inOut',
      overwrite: 'auto',
    });
  }

  // ==========================================
  // Autoplay
  // ==========================================

  protected pause(): void {
    this.isPlaying.set(false);
    this.stopAutoplay();
  }

  protected resume(): void {
    if (this.slides().length > 1) {
      this.isPlaying.set(true);
      this.startAutoplay();
    }
  }

  private startAutoplay(): void {
    this.stopAutoplay();
    this.autoplayId = setInterval(() => this.next(), this.autoplayMs());
  }

  private stopAutoplay(): void {
    if (this.autoplayId !== null) {
      clearInterval(this.autoplayId);
      this.autoplayId = null;
    }
  }

  // ==========================================
  // Swipe gestures (pointer events cover touch + mouse drag)
  // ==========================================

  protected onPointerDown(event: PointerEvent): void {
    this.pointerActive = true;
    this.pointerStartX = event.clientX;
    this.pause(); // don't fight the user's gesture
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.pointerActive) {
      return;
    }
    this.pointerActive = false;

    const delta = event.clientX - this.pointerStartX;
    const threshold = 50;

    if (delta < -threshold) {
      this.next();
    } else if (delta > threshold) {
      this.prev();
    }

    this.resume();
  }

  protected onPointerCancel(): void {
    this.pointerActive = false;
    this.resume();
  }
}
