import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ProgressSpinner } from 'primeng/progressspinner';
import { AuthService } from './core/auth/auth.service';
import { Login } from './features/login/login';
import { Shell } from './layout/shell/shell';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mr-manager',
  imports: [ProgressSpinner, Login, Shell],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly auth = inject(AuthService);

  ngOnInit(): void {
    void this.auth.start();
  }
}
