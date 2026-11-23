// ==========================================
// KEMHA - Contact Info Component
// Company contact details card
// ==========================================

import { ChangeDetectionStrategy, Component } from '@angular/core';

interface ContactChannel {
  icon: string;
  title: string;
  lines: string[];
}

@Component({
  selector: 'app-contact-info',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="contact-info">
      <h2 class="contact-info__title">Get in Touch</h2>
      <p class="contact-info__subtitle">
        Our team typically responds within one business day.
      </p>

      <div class="contact-info__channels">
        @for (channel of channels; track channel.title) {
          <div class="contact-info__item">
            <span class="contact-info__icon">{{ channel.icon }}</span>
            <div>
              <h3>{{ channel.title }}</h3>
              @for (line of channel.lines; track line) {
                <p>{{ line }}</p>
              }
            </div>
          </div>
        }
      </div>

      <div class="contact-info__map">
        <div class="contact-info__map-pin">📍</div>
        <p>KEMHA HQ — 100 Commerce Way, Suite 400<br />New York, NY 10001</p>
      </div>
    </div>
  `,
  styles: `
    .contact-info {
      background: var(--kemha-bg-card);
      border: 1px solid var(--kemha-border);
      border-radius: var(--kemha-radius-lg);
      padding: 32px;
      height: fit-content;
    }

    .contact-info__title {
      font-size: 22px;
      font-weight: 700;
      color: var(--kemha-text-primary);
      margin-bottom: 6px;
    }

    .contact-info__subtitle {
      font-size: 14px;
      color: var(--kemha-text-secondary);
      margin-bottom: 28px;
    }

    .contact-info__channels {
      display: flex;
      flex-direction: column;
      gap: 22px;
      margin-bottom: 28px;
    }

    .contact-info__item {
      display: flex;
      gap: 14px;
      align-items: flex-start;
    }

    .contact-info__icon {
      font-size: 22px;
      flex-shrink: 0;
    }

    .contact-info__item h3 {
      font-size: 15px;
      font-weight: 600;
      color: var(--kemha-text-primary);
      margin-bottom: 4px;
    }

    .contact-info__item p {
      font-size: 14px;
      color: var(--kemha-text-secondary);
      line-height: 1.5;
    }

    .contact-info__map {
      display: flex;
      gap: 12px;
      align-items: flex-start;
      padding-top: 24px;
      border-top: 1px solid var(--kemha-border);
      font-size: 14px;
      color: var(--kemha-text-secondary);
      line-height: 1.6;
    }

    .contact-info__map-pin {
      font-size: 20px;
    }
  `,
})
export class ContactInfoComponent {
  protected readonly channels: ContactChannel[] = [
    {
      icon: '✉',
      title: 'Email',
      lines: ['sales@kemha.com', 'support@kemha.com'],
    },
    {
      icon: '☎',
      title: 'Phone',
      lines: ['+1 (555) 123-4567', 'Mon–Fri, 9am–6pm EST'],
    },
    {
      icon: '💬',
      title: 'Live Chat',
      lines: ['Available on the products page', 'Avg. response: under 2 minutes'],
    },
  ];
}
