// ==========================================
// KEMHA - Footer Component
// Multi-column responsive footer with links
// ==========================================

import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface FooterColumn {
  title: string;
  links: { label: string; link: string }[];
}

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="footer">
      <div class="footer__inner">
        <div class="footer__brand">
          <a routerLink="/" class="footer__logo">
            <span class="footer__logo-mark">K</span>
            <span class="footer__logo-text">KEMHA</span>
          </a>
          <p class="footer__tagline">
            B2B ecommerce, simplified. Quality products, fast delivery,
            enterprise-grade reliability.
          </p>
        </div>

        <div class="footer__columns">
          @for (column of columns; track column.title) {
            <div class="footer__column">
              <h4 class="footer__heading">{{ column.title }}</h4>
              <ul class="footer__links">
                @for (link of column.links; track link.link) {
                  <li>
                    <a [routerLink]="link.link" class="footer__link">{{ link.label }}</a>
                  </li>
                }
              </ul>
            </div>
          }
        </div>
      </div>

      <div class="footer__bottom">
        <p class="footer__copyright">
          &copy; {{ year }} KEMHA. All rights reserved.
        </p>
      </div>
    </footer>
  `,
  styles: `
    .footer {
      background: var(--kemha-bg-secondary);
      border-top: 1px solid var(--kemha-border);
      margin-top: auto;
    }

    .footer__inner {
      max-width: 1200px;
      margin: 0 auto;
      padding: 56px 20px 40px;
      display: grid;
      grid-template-columns: 1.4fr 2fr;
      gap: 48px;
    }

    .footer__logo {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      margin-bottom: 16px;
    }

    .footer__logo-mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 34px;
      height: 34px;
      font-weight: 800;
      font-size: 17px;
      color: #fff;
      background: linear-gradient(135deg, var(--kemha-primary), var(--kemha-accent));
      border-radius: var(--kemha-radius-md);
    }

    .footer__logo-text {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--kemha-text-primary);
    }

    .footer__tagline {
      font-size: 14px;
      line-height: 1.7;
      color: var(--kemha-text-muted);
      max-width: 320px;
    }

    .footer__columns {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 32px;
    }

    .footer__heading {
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--kemha-text-primary);
      margin-bottom: 16px;
    }

    .footer__links {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .footer__link {
      font-size: 14px;
      color: var(--kemha-text-muted);
      text-decoration: none;
      transition: color var(--kemha-transition-fast);
    }
    .footer__link:hover {
      color: var(--kemha-accent-light);
    }

    .footer__bottom {
      border-top: 1px solid var(--kemha-border);
      padding: 20px;
      text-align: center;
    }

    .footer__copyright {
      font-size: 13px;
      color: var(--kemha-text-muted);
    }

    @media (max-width: 768px) {
      .footer__inner {
        grid-template-columns: 1fr;
        gap: 36px;
        padding: 40px 20px 32px;
      }
      .footer__columns {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 480px) {
      .footer__columns {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class FooterComponent {
  protected readonly year = new Date().getFullYear();

  protected readonly columns: FooterColumn[] = [
    {
      title: 'Shop',
      links: [
        { label: 'All Products', link: '/products' },
        { label: 'Categories', link: '/products' },
        { label: 'New Arrivals', link: '/products' },
        { label: 'Deals', link: '/products' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About Us', link: '/about' },
        { label: 'Contact', link: '/contact' },
        { label: 'Careers', link: '/about' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Help Center', link: '/contact' },
        { label: 'Shipping Info', link: '/contact' },
        { label: 'Returns', link: '/contact' },
        { label: 'Privacy Policy', link: '/about' },
      ],
    },
    {
      title: 'Admin',
      links: [
        { label: 'Admin Panel', link: '/admin' },
      ],
    },
  ];
}
