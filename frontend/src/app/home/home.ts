import { Component, inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { Users } from '../users/users';
import { Products } from '../products/products';
import { Tasks } from '../tasks/tasks';

/** Page principale (protégée) qui regroupe les 3 sections CRUD. */
@Component({
  selector: 'app-home',
  imports: [Users, Products, Tasks],
  templateUrl: './home.html',
})
export class Home {
  auth = inject(AuthService);
}
