import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppToastContainerComponent } from './shared/components';

@Component({
  imports: [RouterOutlet, AppToastContainerComponent],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('KEMHA');
}
