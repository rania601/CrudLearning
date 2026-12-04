import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../api.service';
import { Task } from '../models';

@Component({
  selector: 'app-tasks',
  imports: [FormsModule],
  templateUrl: './tasks.html',
})
export class Tasks {
  private api = inject(ApiService);

  tasks = signal<Task[]>([]);
  newTitle = '';
  editingId = signal<number | null>(null);
  editTitle = '';

  remaining = computed(() => this.tasks().filter((t) => !t.done).length);

  constructor() {
    this.load();
  }

  load() {
    this.api.getAll<Task>('tasks').subscribe((data) => this.tasks.set(data));
  }

  // CREATE
  add() {
    if (!this.newTitle.trim()) return;
    this.api.create<Task>('tasks', { title: this.newTitle.trim(), done: false }).subscribe(() => {
      this.newTitle = '';
      this.load();
    });
  }

  // UPDATE (case à cocher)
  toggle(task: Task) {
    this.api
      .update<Task>('tasks', task.id, { title: task.title, done: !task.done })
      .subscribe(() => this.load());
  }

  // UPDATE (édition du titre en ligne)
  startEdit(task: Task) {
    this.editingId.set(task.id);
    this.editTitle = task.title;
  }

  saveEdit(task: Task) {
    if (!this.editTitle.trim()) return;
    this.api
      .update<Task>('tasks', task.id, { title: this.editTitle.trim(), done: task.done })
      .subscribe(() => {
        this.editingId.set(null);
        this.load();
      });
  }

  // DELETE
  remove(task: Task) {
    this.api.delete('tasks', task.id).subscribe(() => this.load());
  }
}
