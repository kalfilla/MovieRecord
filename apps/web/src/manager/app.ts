import { Component, OnInit, inject } from '@angular/core';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { AuthService } from './core/auth/auth.service';
import { Login } from './features/login/login';
import { Shell } from './layout/shell/shell';

@Component({
  selector: 'mr-manager',
  imports: [ProgressSpinnerModule, Login, Shell],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly auth = inject(AuthService);

  ngOnInit(): void {
    void this.auth.start();
  }
}
