import { Component, AfterViewInit, ViewChild, ElementRef, Renderer2, HostListener, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-game',
  standalone: true,
  templateUrl: './game.component.html',
  styleUrl: './game.component.css'
})
export class GameComponent implements AfterViewInit, OnDestroy {

  @ViewChild('missile') missile!: ElementRef<HTMLImageElement>;
  @ViewChild('ufoContainer') ufoContainer!: ElementRef<HTMLDivElement>;

  ufos: HTMLImageElement[] = [];

  score = 0;
  timeLeft = 60;

  ufo_hstep = 5;
  alreadyLaunched = false;
  pid: any = null;
  timerId: any = null;

  readonly MARGIN = 8;

  private isGamePage = true; 

  constructor(private renderer: Renderer2) {}


  ngOnDestroy(): void {
    this.isGamePage = false;
    clearInterval(this.timerId);
    clearInterval(this.pid);
  }


  ngAfterViewInit(): void {

    if (!window.location.pathname.endsWith('/game')) {
      return;
    }
    const prefsRaw = localStorage.getItem("prefs");

    if (!prefsRaw) {
      alert(" Debes configurar tus preferencias antes de jugar.");
      window.location.href = "/preferences";
      return;
    }

    let prefs;
    try {
      prefs = JSON.parse(prefsRaw);
    } catch {
      alert("Tus preferencias están dañadas. Configúralas de nuevo.");
      window.location.href = "/preferences";
      return;
    }

    if (!prefs.ufos || !prefs.time || prefs.ufos <= 0 || prefs.time <= 0) {
      alert("⚠️ Preferencias incompletas. Configúralas antes de jugar.");
      window.location.href = "/preferences";
      return;
    }

    this.timeLeft = prefs.time;

    const m = this.missile.nativeElement;
    m.style.left = '300px';
    m.style.bottom = '10px';

    this.createUFOs();
    setInterval(() => this.moveUFOs(), 25);
    this.startTimer();
  }


  @HostListener('window:keydown', ['$event'])
  keyboardController(event: KeyboardEvent) {
    if (!this.alreadyLaunched) {
      if (event.key === 'ArrowRight') this.moveMissileRight();
      if (event.key === 'ArrowLeft') this.moveMissileLeft();
      if (event.key === ' ') this.pullTrigger();
    }
  }


  moveMissileRight() {
    const m = this.missile.nativeElement;
    let left = parseInt(m.style.left || "300");
    m.style.left = left + 10 + "px";
  }

  moveMissileLeft() {
    const m = this.missile.nativeElement;
    let left = parseInt(m.style.left || "300");
    left -= 10;
    if (left < 0) left = 0;
    m.style.left = left + "px";
  }

  pullTrigger() {
    if (!this.alreadyLaunched) {
      this.alreadyLaunched = true;
      this.pid = setInterval(() => this.launch(), 10);
    }
  }

  launch() {
    const m = this.missile.nativeElement;
    let bottom = parseInt(m.style.bottom);

    bottom += 5;
    m.style.bottom = bottom + "px";

    const hit = this.checkHit();

    if (hit) {
      clearInterval(this.pid);
      this.alreadyLaunched = false;
      m.style.bottom = "10px";
      this.score += 100;

      hit.src = "assets/ufo/explosion.gif";

      setTimeout(() => {
        hit.remove();
        this.ufos = this.ufos.filter(u => u !== hit);

        if (this.ufos.length === 0 && this.isGamePage) {
          this.endGame(true);
        }
      }, 800);

      return;
    }

    if (bottom > 600) {
      clearInterval(this.pid);
      this.alreadyLaunched = false;
      m.style.bottom = "10px";
    }
  }

  checkHit() {
    const m = this.missile.nativeElement;
    let m_left = parseInt(m.style.left);
    let m_bottom = parseInt(m.style.bottom);

    for (let u of this.ufos) {
      let u_left = parseInt(u.style.left);
      let u_bottom = parseInt(u.style.bottom);

      if (
        m_bottom + 70 > u_bottom &&
        m_bottom < u_bottom + 60 &&
        m_left + 20 > u_left &&
        m_left + 20 < u_left + 60
      ) {
        return u;
      }
    }
    return null;
  }

  createUFOs() {
    const prefs = JSON.parse(localStorage.getItem("prefs")!);
    let count = prefs.ufos;

    for (let i = 0; i < count; i++) {
      const u = this.renderer.createElement('img');
      u.src = "assets/ufo/ufo.png";
      u.classList.add('ufo');

      u.style.bottom = (375 + i * 40) + "px";
      u.style.left = (i * 120) + "px";

      this.renderer.appendChild(this.ufoContainer.nativeElement, u);
      this.ufos.push(u);
    }
  }

  moveUFOs() {
    const rlimit = window.innerWidth;

    for (let u of this.ufos) {
      let left = parseInt(u.style.left);

      if (left + 60 > rlimit || left < 0) {
        this.ufo_hstep = -this.ufo_hstep;
      }

      u.style.left = (left + this.ufo_hstep) + "px";
    }
  }


  startTimer() {
    this.timerId = setInterval(() => {
      this.timeLeft--;

      if (this.timeLeft <= 0 && this.isGamePage) {
        this.endGame(false);
      }

    }, 1000);
  }


  restartGame() {
    const prefs = JSON.parse(localStorage.getItem("prefs")!);

    this.score = 0;
    this.timeLeft = prefs.time;

    const m = this.missile.nativeElement;
    m.style.left = '300px';
    m.style.bottom = '10px';
    this.alreadyLaunched = false;

    this.ufos.forEach(u => u.remove());
    this.ufos = [];

    this.createUFOs();

    clearInterval(this.timerId);
    this.startTimer();
  }


  endGame(allDestroyed: boolean) {
    clearInterval(this.timerId);
    clearInterval(this.pid);
    this.alreadyLaunched = false;

    if (!this.isGamePage) return; 

    if (allDestroyed) {
      const again = confirm("🎉 ¡Has eliminado todos los OVNIS!\n¿Quieres jugar otra vez?");
      if (again) this.restartGame();
    } else {
      const again = confirm("⏳ ¡Tiempo terminado!\n¿Quieres jugar otra vez?");
      if (again) this.restartGame();
    }
  }
}
