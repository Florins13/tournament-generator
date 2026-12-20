import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from './services/login.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.sass',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private loginService = inject(LoginService);
  private router = inject(Router);

  loginForm = this.fb.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  onAttemptLogin(): void {
    const { username, password } = this.loginForm.value;
    if (!username || !password) {
      alert('Fields are missing');
      return;
    }

    this.loginService.getUserFromLogin({ username, password }).subscribe((userInfo) => {
      localStorage.setItem('authenticationData', userInfo.token);
      this.router.navigate(['/home/view']);
    });
  }
}
