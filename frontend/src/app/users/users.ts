import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../api.service';
import { User } from '../models';

const EMPTY: Omit<User, 'id'> = { name: '', email: '', role: 'user' };

@Component({
  selector: 'app-users',
  imports: [FormsModule],
  templateUrl: './users.html',
})
export class Users {
  private api = inject(ApiService);

  users = signal<User[]>([]);
  form = { ...EMPTY };              // données du formulaire
  editingId = signal<number | null>(null); // null = mode création
  error = signal('');

  constructor() {
    this.load();
  }

  load() {
    this.api.getAll<User>('users').subscribe((data) => this.users.set(data));
  }

  save() {
    const request = this.editingId()
      ? this.api.update<User>('users', this.editingId()!, this.form)
      : this.api.create<User>('users', this.form);

    request.subscribe({
      next: () => {
        this.reset();
        this.load();
      },
      error: (e) => this.error.set(e.error?.error ?? 'Erreur'),
    });
  }

  edit(user: User) {
    const { id, ...rest } = user;
    this.form = { ...rest };
    this.editingId.set(id);
  }

  remove(user: User) {
    if (!confirm(`Supprimer ${user.name} ?`)) return;
    this.api.delete('users', user.id).subscribe(() => this.load());
  }

  reset() {
    this.form = { ...EMPTY };
    this.editingId.set(null);
    this.error.set('');
  }
}
