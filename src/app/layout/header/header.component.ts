// ==========================================
// KEMHA - Header Component
// Sticky navigation header with mobile hamburger menu
// ==========================================

import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  PLATFORM_ID,
  AfterViewInit,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Store } from '@ngrx/store';
import { fromEvent, Subject } from 'rxjs';
import { auditTime, takeUntil } from 'rxjs/operators';
import { AppState, AuthActions, selectIsAuthenticated, selectUser } from '../../store';

interface NavLink {
  label: string;
  link: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="header" [class.header--scrolled]="isScrolled()">
      <div class="header__inner">
        <a routerLink="/" class="header__logo">
          <span class="header__logo-mark">K</span>
          <span class="header__logo-text">KEMHA</span>
        </a>

        <nav class="header__nav" [class.header__nav--open]="menuOpen()" aria-label="Main navigation">
          @for (link of navLinks; track link.link) {
            <a
              [routerLink]="link.link"
              routerLinkActive="header__link--active"
              [routerLinkActiveOptions]="{ exact: link.link === '/' }"
              class="header__link"
              (click)="closeMenu()"
            >
              {{ link.label }}
            </a>
          }
        </nav>

        <div class="header__actions">
          @if (isAuthenticated()) {
            <span class="header__user">{{ userName() }}</span>
            <button type="button" class="header__btn header__btn--ghost" (click)="logout()">
              Logout
            </button>
          } @else {
            <a routerLink="/login" class="header__btn header__btn--ghost">Login</a>
            <a routerLink="/register" class="header__btn header__btn--primary">Register</a>
          }

          <button
            type="button"
            class="header__hamburger"
            [class.header__hamburger--open]="menuOpen()"
            aria-label="Toggle navigation menu"
            [attr.aria-expanded]="menuOpen()"
            (click)="toggleMenu()"
          >
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </header>
  `,
  styles: `
    .header {
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(15, 15, 35, 0.85);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid transparent;
      transition: border-color var(--kemha-transition-base),
        background var(--kemha-transition-base);
    }

    .header--scrolled {
      border-bottom-color: var(--kemha-border);
      background: rgba(15, 15, 35, 0.95);
    }

    .header__inner {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
      height: 68px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
    }

    .header__logo {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
    }

    .header__logo-mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      font-weight: 800;
      font-size: 18px;
      color: #fff;
      background: linear-gradient(135deg, var(--kemha-primary), var(--kemha-accent));
      border-radius: var(--kemha-radius-md);
    }

    .header__logo-text {
      font-size: 20px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: var(--kemha-text-primary);
    }

    .header__nav {
      display: flex;
      align-items: center;
      gap: 28px;
      flex: 1;
      justify-content: center;
    }

    .header__link {
      font-size: 14px;
      font-weight: 500;
      color: var(--kemha-text-secondary);
      text-decoration: none;
      padding: 6px 2px;
      position: relative;
      transition: color var(--kemha-transition-fast);
    }

    .header__link:hover {
      color: var(--kemha-text-primary);
    }

    .header__link--active {
      color: var(--kemha-accent-light);
    }
    .header__link--active::after {
      content: '';
      position: absolute;
      bottom: -4px;
      left: 0;
      right: 0;
      height: 2px;
      border-radius: 2px;
      background: var(--kemha-accent);
    }

    .header__actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .header__user {
      font-size: 14px;
      color: var(--kemha-text-secondary);
      max-width: 140px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .header__btn {
      display: inline-flex;
      align-items: center;
      padding: 8px 18px;
      font-size: 13px;
      font-weight: 600;
      font-family: inherit;
      border-radius: var(--kemha-radius-md);
      text-decoration: none;
      cursor: pointer;
      transition: all var(--kemha-transition-fast);
      border: 1px solid transparent;
    }

    .header__btn--ghost {
      color: var(--kemha-text-secondary);
      background: transparent;
    }
    .header__btn--ghost:hover {
      color: var(--kemha-text-primary);
      background: var(--kemha-bg-elevated);
    }

    .header__btn--primary {
      color: var(--kemha-text-primary);
      background: var(--kemha-primary);
    }
    .header__btn--primary:hover {
      background: var(--kemha-primary-light);
    }

    .header__hamburger {
      display: none;
      flex-direction: column;
      justify-content: center;
      gap: 5px;
      width: 42px;
      height: 42px;
      padding: 8px;
      background: transparent;
      border: none;
      cursor: pointer;
    }
    .header__hamburger span {
      display: block;
      height: 2px;
      width: 100%;
      background: var(--kemha-text-primary);
      border-radius: 2px;
      transition: transform var(--kemha-transition-fast),
        opacity var(--kemha-transition-fast);
    }
    .header__hamburger--open span:nth-child(1) {
      transform: translateY(7px) rotate(45deg);
    }
    .header__hamburger--open span:nth-child(2) {
      opacity: 0;
    }
    .header__hamburger--open span:nth-child(3) {
      transform: translateY(-7px) rotate(-45deg);
    }

    @media (max-width: 768px) {
      .header__nav {
        position: fixed;
        top: 68px;
        left: 0;
        right: 0;
        flex-direction: column;
        align-items: stretch;
        gap: 0;
        padding: 12px 20px 20px;
        background: var(--kemha-bg-primary);
        border-bottom: 1px solid var(--kemha-border);
        transform: translateY(-8px);
        opacity: 0;
        pointer-events: none;
        transition: transform var(--kemha-transition-base),
          opacity var(--kemha-transition-base);
      }
      .header__nav--open {
        transform: translateY(0);
        opacity: 1;
        pointer-events: auto;
      }
      .header__link {
        padding: 14px 4px;
        font-size: 16px;
        border-bottom: 1px solid var(--kemha-border-dark, rgba(255,255,255,0.05));
      }
      .header__link--active::after {
        display: none;
      }
      .header__link--active {
        color: var(--kemha-accent-light);
      }
      .header__hamburger {
        display: flex;
      }
      .header__btn--ghost {
        display: none;
      }
    }
  `,
})
export class HeaderComponent implements AfterViewInit, OnDestroy {
  private readonly store = inject(Store<AppState>);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroy$ = new Subject<void>();

  protected readonly navLinks: NavLink[] = [
    { label: 'Home', link: '/' },
    { label: 'Products', link: '/products' },
    { label: 'Cart', link: '/cart' },
    { label: 'About', link: '/about' },
    { label: 'Contact', link: '/contact' },
  ];

  protected readonly isScrolled = signal(false);
  protected readonly menuOpen = signal(false);

  protected readonly isAuthenticated = this.store.selectSignal(selectIsAuthenticated);
  protected readonly user = this.store.selectSignal(selectUser);

  protected readonly userName = () => {
    const u = this.user();
    return u ? `${u.firstName} ${u.lastName}`.trim() : '';
  };

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // RxJS scroll detection with auditTime — updates at most every 100ms
    fromEvent(window, 'scroll')
      .pipe(auditTime(100), takeUntil(this.destroy$))
      .subscribe(() => {
        this.isScrolled.set(window.scrollY > 24);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  protected toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected logout(): void {
    this.store.dispatch(AuthActions.logout());
    this.router.navigate(['/']);
  }
}
