import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  // Formulaire réactif avec validations
  form = inject(FormBuilder).nonNullable.group({
    email: ['admin@example.com', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  loading = signal(false);
  error = signal('');
  showPassword = signal(false);

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // affiche les erreurs sous les champs
      return;
    }

    this.loading.set(true);
    this.error.set('');
    const { email, password } = this.form.getRawValue();

    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/']),
      error: (e) => {
        this.loading.set(false);
        this.error.set(
          e.status === 0 ? "Impossible de joindre l'API (le back .NET est-il lancé ?)" : (e.error?.error ?? 'Erreur'),
        );
      },
    });
  }
}
