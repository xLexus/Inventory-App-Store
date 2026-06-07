import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { IUser } from 'src/app/models/iuser';
import { FirebaseService } from 'src/app/services/firebase-service';
import { UtilsService } from 'src/app/services/utils-service';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.page.html',
  styleUrls: ['./auth.page.scss'],
  standalone: false
})
export class AuthPage implements OnInit {
  form = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', Validators.required)
  })
  utilsSrv = inject(UtilsService)
  firebaseSrv = inject(FirebaseService)

  constructor() { }

  ngOnInit() {
  }

  async submit() {
    if (this.form.valid) {
      const loading = await this.utilsSrv.showLoading()
      await loading.present()
      this.firebaseSrv.signIn(this.form.value as IUser).then((res) => {
        this.getUserInfo(res.user.uid)
      }).catch(error => {
        this.utilsSrv.showToast({
          message: error.message,
          duration: 1500,
          color: 'primary',
          position: 'middle',
          icon: 'alert-circle-outline'
        })
      }).finally(() => {
        loading.dismiss()
      })
    }
  }

  async getUserInfo(uid: string) {
    let path = `users/${uid}`
    this.firebaseSrv.getDocument(path).then((doc) => {
      if (!doc) { throw new Error('Usuario no existe en firestore') }
      const user = doc as IUser
      this.utilsSrv.saveInLocalStorage('user', user)
      this.utilsSrv.routerLink('/list')
      this.form.reset()
      this.utilsSrv.showToast({
        message: `Bienvenido ${user.name}`,
        duration: 1500,
        color: 'primary',
        position: 'middle',
        icon: 'person-circle-outline'
      })
    }).catch(error => {
      this.utilsSrv.showToast({
        message: error.message,
        duration: 1500,
        color: 'primary',
        position: 'middle',
        icon: 'alert-circle-outline'
      })
    })
  }

}
