import { Component, inject } from '@angular/core';
import { FirebaseService } from 'src/app/services/firebase-service';
import { UtilsService } from 'src/app/services/utils-service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage {
  firebaseSrv = inject(FirebaseService);
  utilsSrv = inject(UtilsService);

  constructor() { }

  async logout() {
    this.firebaseSrv.signOut();
    this.utilsSrv.showToast({
      message: 'Sesión cerrada correctamente',
      duration: 1500,
      color: 'medium',
      position: 'bottom',
      icon: 'log-out-outline'
    });
  }
}
