// ==========================================
// KEMHA - Contact Us Component
// Page shell composing contact-info + contact-form
// ==========================================

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HeaderComponent } from '../../layout/header/header.component';
import { FooterComponent } from '../../layout/footer/footer.component';
import { ContactFormComponent } from './contact-form/contact-form.component';
import { ContactInfoComponent } from './contact-info/contact-info.component';

@Component({
  selector: 'app-contact-us',
  standalone: true,
  imports: [HeaderComponent, FooterComponent, ContactFormComponent, ContactInfoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="contact-page">
      <app-header />

      <main class="contact-page__main">
        <div class="contact-page__intro">
          <h1>Contact Us</h1>
          <p>Questions about an order, bulk pricing, or partnerships? We'd love to hear from you.</p>
        </div>

        <div class="contact-page__grid">
          <app-contact-info />
          <app-contact-form />
        </div>
      </main>

      <app-footer />
    </div>
  `,
  styles: `
    .contact-page {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .contact-page__main {
      flex: 1;
      max-width: 1100px;
      width: 100%;
      margin: 0 auto;
      padding: 48px 20px;
    }
    .contact-page__intro {
      margin-bottom: 36px;
    }
    .contact-page__intro h1 {
      font-size: 32px;
      margin-bottom: 8px;
    }
    .contact-page__intro p {
      color: var(--kemha-text-secondary);
      font-size: 15px;
    }
    .contact-page__grid {
      display: grid;
      grid-template-columns: 340px 1fr;
      gap: 32px;
      align-items: start;
    }
    @media (max-width: 900px) {
      .contact-page__grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class ContactUsComponent {}
