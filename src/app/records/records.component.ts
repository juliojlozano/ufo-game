import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RecordsService } from '../shared/services/record.service';
import { AuthService } from '../shared/services/auth.service';

@Component({
  selector: 'app-records',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './records.component.html',
  styleUrl: './records.component.css'
})
export class RecordsComponent {

  globalRecords: any[] = [];
  userRecords: any[] = [];
  username: string | null = null;
  token: string | null = null;

  constructor(
    private recordsService: RecordsService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadGlobalRecords();
    this.loadUserRecords();
  }

  // 🌍 Top 10 global
  loadGlobalRecords() {
    this.recordsService.getGlobalRecords().subscribe({
      next: (data) => {
        this.globalRecords = data;
      },
      error: () => {
        console.error("Error cargando records globales");
      }
    });
  }

  // 👤 Records del usuario
  loadUserRecords() {
    this.token = this.authService.getToken();

    if (!this.token) {
      console.warn("No hay token. El usuario no ha iniciado sesión.");
      return;
    }

    // Decodificar el username desde el token JWT
    const payload = JSON.parse(atob(this.token.split('.')[1]));
    this.username = payload.username;

    if (!this.username) {
      console.warn("No se encontró username en el token.");
      return;
    }

    const authHeader = "Bearer " + this.token;

    this.recordsService.getUserRecords(this.username, authHeader)
      .subscribe({
        next: (data) => {
          this.userRecords = data;
        },
        error: (err) => {
          console.error("Error cargando records del usuario:", err);
        }
      });
  }
}
