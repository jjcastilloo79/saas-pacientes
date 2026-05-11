import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AppState } from './state/app.state';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class App implements OnInit {
  private readonly appState    = inject(AppState);
  private readonly authService = inject(AuthService);

  ngOnInit(): void {
    this.appState.initDarkMode();
  }
}
