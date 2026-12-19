import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { SeoService } from './core/services';
import type { RouteSeo } from './core/services';
import { AppToastContainerComponent } from './shared/components';

@Component({
  imports: [RouterOutlet, AppToastContainerComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('KEMHA');

  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);

  constructor() {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((event) => {
        let snapshot = this.activatedRoute.snapshot;
        while (snapshot.firstChild) {
          snapshot = snapshot.firstChild;
        }
        const path = event.urlAfterRedirects.split('?')[0];
        this.seo.applyRouteMeta(snapshot.data['seo'] as RouteSeo | undefined, path);
      });
  }
}
