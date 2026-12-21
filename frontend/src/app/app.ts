import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly message = signal('Loading…');

  constructor() {
    inject(HttpClient).get('/api/hello', { responseType: 'text' })
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (message) => this.message.set(message),
        error: () => this.message.set('Could not reach the backend. Start it and refresh this page.'),
      });
  }
}
