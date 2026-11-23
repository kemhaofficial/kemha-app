// ==========================================
// KEMHA - Timeline Component
// Company history timeline with scroll reveal
// ==========================================

import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
} from '@angular/core';
import { DeviceService } from '../../../core/services/device.service';

interface TimelineEvent {
  year: string;
  title: string;
  description: string;
}

@Component({
  selector: 'app-timeline',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="timeline">
      <div class="timeline__header" [class.timeline__header--visible]="visible()">
        <span class="timeline__eyebrow">Our Journey</span>
        <h2>How we got here</h2>
      </div>

      <div class="timeline__track">
        <div class="timeline__line"></div>

        @for (event of events; track event.year; let i = $index) {
          <div
            class="timeline__item"
            [class.timeline__item--visible]="visible()"
            [style.transition-delay.ms]="i * 150"
            [class.timeline__item--left]="i % 2 === 0"
          >
            <div class="timeline__dot"></div>
            <div class="timeline__card">
              <span class="timeline__year">{{ event.year }}</span>
              <h3>{{ event.title }}</h3>
              <p>{{ event.description }}</p>
            </div>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .timeline {
      padding: 80px 0;
      max-width: 900px;
      margin: 0 auto;
      padding-left: 20px;
      padding-right: 20px;
    }
    .timeline__header {
      text-align: center;
      margin-bottom: 56px;
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.6s ease, transform 0.6s ease;
    }
    .timeline__header--visible {
      opacity: 1;
      transform: translateY(0);
    }
    .timeline__eyebrow {
      display: inline-block;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--kemha-accent-light);
      margin-bottom: 12px;
    }
    .timeline__header h2 {
      font-size: 32px;
    }

    .timeline__track {
      position: relative;
      padding: 20px 0;
    }

    .timeline__line {
      position: absolute;
      left: 50%;
      top: 0;
      bottom: 0;
      width: 2px;
      transform: translateX(-50%);
      background: linear-gradient(180deg, var(--kemha-primary), var(--kemha-accent));
      border-radius: 2px;
    }

    .timeline__item {
      position: relative;
      width: 50%;
      padding: 12px 40px;
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.6s ease, transform 0.6s ease;
    }
    .timeline__item--visible {
      opacity: 1;
      transform: translateY(0);
    }
    .timeline__item--left {
      left: 0;
      text-align: right;
    }
    .timeline__item:not(.timeline__item--left) {
      left: 50%;
      text-align: left;
    }

    .timeline__dot {
      position: absolute;
      top: 24px;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--kemha-accent-light);
      border: 3px solid var(--kemha-bg-primary);
      box-shadow: 0 0 0 2px var(--kemha-primary);
    }
    .timeline__item--left .timeline__dot {
      right: -7px;
    }
    .timeline__item:not(.timeline__item--left) .timeline__dot {
      left: -7px;
    }

    .timeline__card {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      padding: 20px 24px;
      transition: border-color var(--kemha-transition-base);
    }
    .timeline__card:hover {
      border-color: var(--kemha-primary-light);
    }

    .timeline__year {
      font-size: 13px;
      font-weight: 700;
      color: var(--kemha-accent-light);
      letter-spacing: 0.05em;
    }
    .timeline__card h3 {
      font-size: 17px;
      margin: 6px 0;
    }
    .timeline__card p {
      font-size: 14px;
      color: var(--kemha-text-secondary);
      line-height: 1.6;
    }

    @media (max-width: 640px) {
      .timeline__line {
        left: 20px;
      }
      .timeline__item,
      .timeline__item--left {
        width: 100%;
        left: 0 !important;
        text-align: left;
        padding-left: 56px;
        padding-right: 0;
      }
      .timeline__dot {
        left: 13px !important;
        right: auto !important;
      }
    }
  `,
})
export class TimelineComponent implements AfterViewInit {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly deviceService = inject(DeviceService);

  protected readonly visible = signal(false);
  private observer?: IntersectionObserver;

  protected readonly events: TimelineEvent[] = [
    { year: '2021', title: 'Founded', description: 'KEMHA launched with a mission to simplify B2B procurement.' },
    { year: '2022', title: 'First 100 Suppliers', description: 'Expanded catalog across electronics, office, and industrial categories.' },
    { year: '2023', title: 'Platform v1', description: 'Self-serve ordering, net-30 invoicing, and bulk pricing tiers.' },
    { year: '2024', title: '10,000th Order', description: 'Milestone reached — serving businesses in 40+ countries.' },
    { year: '2025', title: 'KEMHA v2', description: 'New mobile experience, API access, and AI-powered recommendations.' },
  ];

  ngAfterViewInit(): void {
    if (this.deviceService.prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      this.visible.set(true);
      return;
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          this.visible.set(true);
          this.observer?.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    this.observer.observe(this.host.nativeElement);
  }
}
