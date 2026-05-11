import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { SpinnerComponent } from '../../../shared/components/ui/spinner/spinner.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SpinnerComponent],
  template: `
    <div class="bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 p-8 shadow-2xl">
      <!-- Header -->
      <div class="mb-8">
        <h2 class="text-2xl font-bold text-white">Iniciar sesión</h2>
        <p class="text-blue-300 text-sm mt-1">Ingresa tus credenciales para continuar</p>
      </div>

      <!-- Error banner -->
      @if (errorMessage()) {
        <div class="mb-4 p-3.5 rounded-lg bg-red-500/20 border border-red-400/30 text-red-200 text-sm flex items-start gap-2 animate-fade-in">
          <span class="mt-0.5 flex-shrink-0">⚠️</span>
          <span>{{ errorMessage() }}</span>
        </div>
      }

      <!-- Form -->
      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-5" novalidate>
        <!-- Email -->
        <div>
          <label for="email" class="block text-sm font-medium text-blue-200 mb-1.5">
            Correo electrónico
          </label>
          <input
            id="email"
            type="email"
            formControlName="email"
            placeholder="correo@empresa.com"
            autocomplete="email"
            class="block w-full rounded-lg border bg-white/10 border-white/20 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
            [class.border-red-400]="emailInvalid()"
          />
          @if (emailInvalid()) {
            <p class="mt-1.5 text-xs text-red-300">
              {{ emailError() }}
            </p>
          }
        </div>

        <!-- Password -->
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label for="password" class="block text-sm font-medium text-blue-200">
              Contraseña
            </label>
            <a href="#" class="text-xs text-blue-400 hover:text-blue-300 transition-colors">
              ¿Olvidaste tu contraseña?
            </a>
          </div>
          <div class="relative">
            <input
              id="password"
              [type]="showPassword() ? 'text' : 'password'"
              formControlName="password"
              placeholder="••••••••"
              autocomplete="current-password"
              class="block w-full rounded-lg border bg-white/10 border-white/20 px-3.5 py-2.5 pr-10 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all"
              [class.border-red-400]="passwordInvalid()"
            />
            <button
              type="button"
              (click)="showPassword.update(v => !v)"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white/80 transition-colors text-lg"
            >{{ showPassword() ? '🙈' : '👁️' }}</button>
          </div>
          @if (passwordInvalid()) {
            <p class="mt-1.5 text-xs text-red-300">La contraseña es obligatoria</p>
          }
        </div>

        <!-- Remember me -->
        <div class="flex items-center gap-2">
          <input
            id="rememberMe"
            type="checkbox"
            formControlName="rememberMe"
            class="w-4 h-4 rounded border-white/30 bg-white/10 text-blue-500 focus:ring-blue-400 cursor-pointer"
          />
          <label for="rememberMe" class="text-sm text-blue-200 cursor-pointer">
            Mantener sesión activa
          </label>
        </div>

        <!-- Submit -->
        <button
          type="submit"
          class="w-full btn bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 text-base shadow-lg shadow-blue-500/30 transition-all duration-200 disabled:opacity-50"
          [disabled]="loading()"
        >
          @if (loading()) {
            <app-spinner size="1.25rem" />
            <span>Iniciando sesión...</span>
          } @else {
            <span>Iniciar sesión</span>
          }
        </button>
      </form>

      <!-- Divider -->
      <div class="mt-6 pt-6 border-t border-white/10 text-center">
        <p class="text-blue-300 text-sm">
          ¿No tienes cuenta?
          <a href="#" class="text-white font-medium hover:underline ml-1">Contacta al administrador</a>
        </p>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb          = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router      = inject(Router);
  private readonly route       = inject(ActivatedRoute);

  readonly loading      = signal(false);
  readonly errorMessage = signal('');
  readonly showPassword = signal(false);

  readonly form = this.fb.nonNullable.group({
    email:      ['', [Validators.required, Validators.email]],
    password:   ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [false],
  });

  readonly emailInvalid    = () => this.form.controls.email.invalid && this.form.controls.email.touched;
  readonly passwordInvalid = () => this.form.controls.password.invalid && this.form.controls.password.touched;

  readonly emailError = () => {
    const ctrl = this.form.controls.email;
    if (ctrl.hasError('required')) return 'El correo es obligatorio';
    if (ctrl.hasError('email'))    return 'Ingresa un correo válido';
    return '';
  };

  onSubmit(): void {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/dashboard';
        this.router.navigateByUrl(returnUrl);

    // if (this.form.invalid) {
    //   this.form.markAllAsTouched();
    //   return;
    // }

    /*
    this.loading.set(true);
    this.errorMessage.set('');

    const { email, password, rememberMe } = this.form.getRawValue();

    this.authService.login({ email, password, rememberMe }).subscribe({
      next: ({ error }) => {
        this.loading.set(false);
        if (error) {
          this.errorMessage.set(this.translateError(error));
          return;
        }
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/dashboard';
        this.router.navigateByUrl(returnUrl);
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('Error de conexión. Inténtalo de nuevo.');
      },
    });*/
  }

  private translateError(error: string): string {
    const map: Record<string, string> = {
      'Invalid login credentials': 'Correo o contraseña incorrectos',
      'Email not confirmed': 'Debes confirmar tu correo primero',
      'Too many requests': 'Demasiados intentos. Espera unos minutos.',
    };
    return map[error] ?? error;
  }
}
