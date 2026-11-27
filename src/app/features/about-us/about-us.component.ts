// ==========================================
// KEMHA - About Us Component
// Page shell: hero, mission, team, timeline sections
// ==========================================

import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { fromEvent, Subject } from 'rxjs';
import { auditTime, takeUntil } from 'rxjs/operators';
import { HeaderComponent } from '../../layout/header/header.component';
import { FooterComponent } from '../../layout/footer/footer.component';
import { MissionSectionComponent } from './mission-section/mission-section.component';

@Component({
  selector: 'app-about-us',
  standalone: true,
  imports: [
    RouterLink,
    HeaderComponent,
    FooterComponent,
    MissionSectionComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="about-page">
      <app-header />

      <!-- Scroll progress bar -->
      <div class="about-progress" [style.width.%]="scrollProgress()"></div>

      <main class="about-page__main">
        <section class="about-hero" #hero>
          <h1>About KEMHA</h1>
          <p>
            KEMHA is a B2B ecommerce platform built for businesses that need
            reliable suppliers, transparent pricing, and fast fulfillment.
          </p>
          <a routerLink="/products" class="about-hero__btn">Explore Products</a>
        </section>

        <app-mission-section />
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .about-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      position: relative;
    }

    .about-progress {
      position: fixed;
      top: 0;
      left: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--kemha-primary-light), var(--kemha-accent-light));
      z-index: 200;
      transition: width 0.1s linear;
    }

    .about-page__main {
      flex: 1;
    }

    .about-hero {
      text-align: center;
      padding: 90px 20px 70px;
      background:
        radial-gradient(ellipse 60% 50% at 50% 0%, rgba(107, 33, 168, 0.25), transparent),
        var(--kemha-bg-primary);
    }
    .about-hero h1 {
      font-size: clamp(36px, 6vw, 52px);
      margin-bottom: 18px;
    }
    .about-hero p {
      font-size: 17px;
      color: var(--kemha-text-secondary);
      max-width: 640px;
      margin: 0 auto 32px;
      line-height: 1.7;
    }
    .about-hero__btn {
      display: inline-block;
      padding: 13px 36px;
      font-size: 15px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
      border-radius: var(--kemha-radius-full);
      text-decoration: none;
      transition: background var(--kemha-transition-fast);
    }
    .about-hero__btn:hover {
      background: var(--kemha-primary-light);
    }
  `,
})
export class AboutUsComponent implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroy$ = new Subject<void>();

  /** 0–100 scroll progress for the top progress bar */
  protected readonly scrollProgress = signal(0);

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    fromEvent(window, 'scroll')
      .pipe(auditTime(50), takeUntil(this.destroy$))
      .subscribe(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        this.scrollProgress.set(max > 0 ? (window.scrollY / max) * 100 : 0);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
