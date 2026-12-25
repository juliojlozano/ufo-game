import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'app-preferences',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './preferences.component.html',
  styleUrl: './preferences.component.css'
})
export class PreferencesComponent {

  message = "";

  form = new FormGroup({
    ufos: new FormControl(5, [Validators.required, Validators.min(1), Validators.max(10)]),
    time: new FormControl(60, [Validators.required, Validators.min(10), Validators.max(300)])
  });

  constructor() {
    const prefs = JSON.parse(localStorage.getItem("prefs") || "{}");

    if (prefs.ufos) this.form.controls.ufos.setValue(prefs.ufos);
    if (prefs.time) this.form.controls.time.setValue(prefs.time);
  }

  savePrefs() {
    if (this.form.invalid) {
      this.message = "Revisa los valores introducidos.";
      return;
    }

    localStorage.setItem("prefs", JSON.stringify(this.form.value));

    this.message = "Preferencias guardadas correctamente ✔";
  }
}
