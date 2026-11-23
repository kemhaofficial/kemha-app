// ==========================================
// KEMHA - Mission Section Component
// Mission/vision cards with scroll-reveal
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

interface MissionCard {
  icon: string;
  title: string;
  text: string;
}

@Component({
  selector: 'app-mission-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="mission" #section>
      <div class="mission__header" [class.mission__header--visible]="visible()">
        <span class="mission__eyebrow">Our Mission</span>
        <h2>Building the backbone of modern commerce</h2>
        <p>
          We exist to make B2B procurement as simple as ordering lunch —
          transparent pricing, reliable supply, and tools that scale with you.
        </p>
      </div>

      <div class="mission__cards">
        @for (card of cards; track card.title; let i = $index) {
          <div
            class="mission-card"
            [class.mission-card--visible]="visible()"
            [style.transition-delay.ms]="i * 120"
          >
            <span class="mission-card__icon">{{ card.icon }}</span>
            <h3>{{ card.title }}</h3>
            <p>{{ card.text }}</p>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .mission {
      padding: 80px 0;
    }
    .mission__header {
      max-width: 640px;
      margin: 0 auto 48px;
      text-align: center;
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.6s ease, transform 0.6s ease;
    }
    .mission__header--visible {
      opacity: 1;
      transform: translateY(0);
    }
    .mission__eyebrow {
      display: inline-block;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--kemha-accent-light);
      margin-bottom: 12px;
    }
    .mission__header h2 {
      font-size: 32px;
      margin-bottom: 14px;
    }
    .mission__header p {
      color: var(--kemha-text-secondary);
      line-height: 1.7;
    }
    .mission__cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 24px;
      max-width: 1000px;
      margin: 0 auto;
      padding: 0 20px;
    }
    .mission-card {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      padding: 28px;
      opacity: 0;
      transform: translateY(30px);
      transition: opacity 0.6s ease, transform 0.6s ease,
        border-color var(--kemha-transition-base);
    }
    .mission-card--visible {
      opacity: 1;
      transform: translateY(0);
    }
    .mission-card:hover {
      border-color: var(--kemha-primary-light);
    }
    .mission-card__icon {
      font-size: 30px;
      display: block;
      margin-bottom: 14px;
    }
    .mission-card h3 {
      font-size: 17px;
      margin-bottom: 8px;
    }
    .mission-card p {
      font-size: 14px;
      color: var(--kemha-text-secondary);
      line-height: 1.6;
    }
  `,
})
export class MissionSectionComponent implements AfterViewInit {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly deviceService = inject(DeviceService);

  protected readonly visible = signal(false);
  private observer?: IntersectionObserver;

  protected readonly cards: MissionCard[] = [
    {
      icon: '🎯',
      title: 'Mission',
      text: 'Eliminate friction in B2B procurement so businesses can focus on growth, not paperwork.',
    },
    {
      icon: '🔭',
      title: 'Vision',
      text: 'A world where every business — regardless of size — accesses enterprise-grade supply chains.',
    },
    {
      icon: '🤝',
      title: 'Promise',
      text: 'Fair pricing, honest lead times, and support that answers when it matters.',
    },
  ];

  ngAfterViewInit(): void {
    // Reduced motion: show immediately without observer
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
      { threshold: 0.2 }
    );
    this.observer.observe(this.host.nativeElement);
  }
}
