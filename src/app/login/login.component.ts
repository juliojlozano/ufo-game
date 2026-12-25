import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  errorMessage = "";

  form = new FormGroup({
    username: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required)
  });

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    if (this.form.invalid) {
      this.errorMessage = "Completa todos los campos";
      return;
    }

    const { username, password } = this.form.value;

    this.auth.login(username!, password!).subscribe({
      next: (res) => {

        // El token llega en el BODY: "Bearer eyJhbGciOi..."
        const rawToken = res.body as string;
        if (!rawToken) {
          this.errorMessage = "Error: no se recibió token";
          return;
        }

        const token = rawToken.replace("Bearer ", "");

        this.auth.saveToken(token);
        this.errorMessage = "";

        this.router.navigate(['/game']);
      },
      error: () => {
        this.errorMessage = "Usuario o contraseña incorrectos";
      }
    });
  }
}
