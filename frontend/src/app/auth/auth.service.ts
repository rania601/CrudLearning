import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from '../api.service';

export interface Session {
  token: string;
  name: string;
  email: string;
}

const STORAGE_KEY = 'session';

/** Gère la connexion : appelle l'API et garde la session dans le localStorage. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  session = signal<Session | null>(this.restore());
  isLoggedIn = computed(() => this.session() !== null);

  login(email: string, password: string) {
    return this.http
      .post<Session>(`${API_URL}/auth/login`, { email, password })
      .pipe(tap((session) => this.save(session)));
  }

  logout() {
    if (this.session()) {
      // On prévient le serveur, sans attendre la réponse
      this.http.post(`${API_URL}/auth/logout`, {}).subscribe({ error: () => {} });
    }
    this.clear();
  }

  /** Vide la session locale et renvoie vers la page de connexion. */
  clear() {
    localStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
    this.router.navigate(['/login']);
  }

  private save(session: Session) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this.session.set(session);
  }

  private restore(): Session | null {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    } catch {
      return null;
    }
  }
}
