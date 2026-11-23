// ==========================================
// KEMHA - Team Section Component
// Team member cards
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

interface TeamMember {
  name: string;
  role: string;
  initials: string;
  gradient: string;
}

@Component({
  selector: 'app-team-section',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="team">
      <div class="team__header" [class.team__header--visible]="visible()">
        <span class="team__eyebrow">The Team</span>
        <h2>People behind KEMHA</h2>
        <p>A small team obsessed with making procurement effortless.</p>
      </div>

      <div class="team__grid">
        @for (member of members; track member.name; let i = $index) {
          <div
            class="team-card"
            [class.team-card--visible]="visible()"
            [style.transition-delay.ms]="i * 100"
          >
            <div class="team-card__avatar" [style.background]="member.gradient">
              {{ member.initials }}
            </div>
            <h3>{{ member.name }}</h3>
            <p>{{ member.role }}</p>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .team {
      padding: 80px 0;
      background: var(--kemha-bg-secondary);
    }
    .team__header {
      max-width: 640px;
      margin: 0 auto 48px;
      text-align: center;
      opacity: 0;
      transform: translateY(24px);
      transition: opacity 0.6s ease, transform 0.6s ease;
    }
    .team__header--visible {
      opacity: 1;
      transform: translateY(0);
    }
    .team__eyebrow {
      display: inline-block;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--kemha-accent-light);
      margin-bottom: 12px;
    }
    .team__header h2 {
      font-size: 32px;
      margin-bottom: 14px;
    }
    .team__header p {
      color: var(--kemha-text-secondary);
    }
    .team__grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 24px;
      max-width: 1000px;
      margin: 0 auto;
      padding: 0 20px;
    }
    .team-card {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      padding: 32px 24px;
      text-align: center;
      opacity: 0;
      transform: translateY(30px);
      transition: opacity 0.6s ease, transform 0.6s ease,
        border-color var(--kemha-transition-base);
    }
    .team-card--visible {
      opacity: 1;
      transform: translateY(0);
    }
    .team-card:hover {
      border-color: var(--kemha-primary-light);
      transform: translateY(-4px);
    }
    .team-card__avatar {
      width: 72px;
      height: 72px;
      margin: 0 auto 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 26px;
      font-weight: 700;
      color: #fff;
      border-radius: 50%;
    }
    .team-card h3 {
      font-size: 17px;
      margin-bottom: 4px;
    }
    .team-card p {
      font-size: 13px;
      color: var(--kemha-text-muted);
    }
  `,
})
export class TeamSectionComponent implements AfterViewInit {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly deviceService = inject(DeviceService);

  protected readonly visible = signal(false);
  private observer?: IntersectionObserver;

  protected readonly members: TeamMember[] = [
    { name: 'Alex Rivera', role: 'CEO & Co-founder', initials: 'AR', gradient: 'linear-gradient(135deg, #6b21a8, #a855f7)' },
    { name: 'Priya Sharma', role: 'CTO & Co-founder', initials: 'PS', gradient: 'linear-gradient(135deg, #1e3a5f, #3b82f6)' },
    { name: 'Marcus Chen', role: 'Head of Operations', initials: 'MC', gradient: 'linear-gradient(135deg, #3d1f2e, #ef4444)' },
    { name: 'Elena Volkov', role: 'Head of Product', initials: 'EV', gradient: 'linear-gradient(135deg, #1f3d2e, #10b981)' },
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
      { threshold: 0.2 }
    );
    this.observer.observe(this.host.nativeElement);
  }
}
