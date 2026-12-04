import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

/** URL de l'API .NET (voir backend/Program.cs) */
export const API_URL = 'http://localhost:3000/api';

/**
 * Service générique qui appelle les routes CRUD du backend.
 * `resource` = 'users' | 'products' | 'tasks'
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  // READ (GET)
  getAll<T>(resource: string) {
    return this.http.get<T[]>(`${API_URL}/${resource}`);
  }

  // CREATE (POST)
  create<T>(resource: string, item: Omit<T, 'id'>) {
    return this.http.post<T>(`${API_URL}/${resource}`, item);
  }

  // UPDATE (PUT)
  update<T>(resource: string, id: number, item: Omit<T, 'id'>) {
    return this.http.put<T>(`${API_URL}/${resource}/${id}`, item);
  }

  // DELETE
  delete(resource: string, id: number) {
    return this.http.delete<void>(`${API_URL}/${resource}/${id}`);
  }
}
