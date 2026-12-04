import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../api.service';
import { Product } from '../models';

const EMPTY: Omit<Product, 'id'> = { name: '', price: 0, stock: 0, category: '' };

@Component({
  selector: 'app-products',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './products.html',
})
export class Products {
  private api = inject(ApiService);

  products = signal<Product[]>([]);
  form = { ...EMPTY };
  editingId = signal<number | null>(null);
  error = signal('');
  search = signal('');

  // Liste filtrée par la recherche (recalculée automatiquement)
  filtered = computed(() => {
    const s = this.search().toLowerCase();
    return this.products().filter(
      (p) => p.name.toLowerCase().includes(s) || p.category.toLowerCase().includes(s),
    );
  });

  // Valeur totale du stock
  total = computed(() => this.products().reduce((sum, p) => sum + p.price * p.stock, 0));

  constructor() {
    this.load();
  }

  load() {
    this.api.getAll<Product>('products').subscribe((data) => this.products.set(data));
  }

  save() {
    const request = this.editingId()
      ? this.api.update<Product>('products', this.editingId()!, this.form)
      : this.api.create<Product>('products', this.form);

    request.subscribe({
      next: () => {
        this.reset();
        this.load();
      },
      error: (e) => this.error.set(e.error?.error ?? 'Erreur'),
    });
  }

  edit(product: Product) {
    const { id, ...rest } = product;
    this.form = { ...rest };
    this.editingId.set(id);
  }

  remove(product: Product) {
    if (!confirm(`Supprimer ${product.name} ?`)) return;
    this.api.delete('products', product.id).subscribe(() => this.load());
  }

  reset() {
    this.form = { ...EMPTY };
    this.editingId.set(null);
    this.error.set('');
  }
}
