import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {

  usernameAvailable: boolean | null = null;
  typingTimeout: any;

  form = new FormGroup({
    username: new FormControl('', [
      Validators.required,
      Validators.minLength(3),
      Validators.pattern(/^[a-zA-Z0-9_]+$/) 
    ]),
    email: new FormControl('', [
      Validators.required,
      Validators.email
    ]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(4)
    ])
  });

  constructor(private auth: AuthService) {}

  
  onTypingUsername() {
    clearTimeout(this.typingTimeout);

    const username = this.form.get('username')?.value?.trim();

    if (!username || username.length < 3) {
      this.usernameAvailable = null;
      return;
    }

    this.typingTimeout = setTimeout(() => {
      this.checkUsername();
    }, 500);
  }

  
  checkUsername() {
    const username = this.form.get('username')?.value?.trim();

    if (!username) {
      this.usernameAvailable = null;
      return;
    }

    console.log("Comprobando username:", username);

    this.auth.checkUsername(username).subscribe({
      next: () => {
        console.log("USERNAME EXISTE");
        this.usernameAvailable = false; 
      },
      error: (err) => {
        if (err.status === 404) {
          console.log("USERNAME DISPONIBLE");
          this.usernameAvailable = true;
        } else {
          console.error("Error inesperado en checkUsername", err);
          alert("Error comprobando el usuario.");
        }
      }
    });
  }

  
  register() {
    console.log("REGISTER EJECUTADO");

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      alert("Debes rellenar todos los campos correctamente.");
      return;
    }

    if (this.usernameAvailable === null) {
      alert("Debes comprobar el nombre de usuario antes de registrarte.");
      return;
    }

    if (this.usernameAvailable === false) {
      alert("El nombre de usuario ya existe");
      return;
    }

    const { username, email, password } = this.form.value;

    console.log("Datos enviados al servidor:", { username, email, password });

    this.auth.registerUser(username!, email!, password!).subscribe({
      next: () => {
        alert("Registrado correctamente");
        this.form.reset();
        this.usernameAvailable = null;
      },
      error: (err) => {
        console.error("Error del servidor:", err);

        if (err.status === 409) {
          alert("Ese nombre de usuario ya está registrado.");
        } else if (err.status === 400) {
          alert("Datos inválidos. Revisa los campos.");
        } else {
          alert("Error al registrar. Inténtalo más tarde.");
        }
      }
    });
  }
}
