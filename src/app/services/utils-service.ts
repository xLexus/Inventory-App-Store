import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, AlertOptions, LoadingController, ModalController, ModalOptions, ToastController, ToastOptions } from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'

@Injectable({
  providedIn: 'root'
})
export class UtilsService {
  loadingCtrl = inject(LoadingController)
  toastCtrl = inject(ToastController)
  router = inject(Router)
  alertCtrl = inject(AlertController)
  modalCtrl = inject(ModalController)

  //LOADING
  async showLoading() {
    return this.loadingCtrl.create({ spinner: 'crescent' })
  }

  //TOAST
  async showToast(opts: ToastOptions) {
    const toast = await this.toastCtrl.create(opts)
    toast.present()
  }

  //NAVEGACION
  routerLink(url: string) {
    return this.router.navigateByUrl(url)
  }

  //ALERTAS
  showAlert(opts: AlertOptions) {
    return this.alertCtrl.create(opts)
  }

  //LOCAL STORAGE
  saveInLocalStorage(key: string, value: any) {
    return localStorage.setItem(key, JSON.stringify(value))
  }

  getFromLocalStorage<T>(key: string): T | null {
    const item = localStorage.getItem(key)
    if (item) {
      return JSON.parse(item) as T
    }
    return null
  }

  //MODAL
  async showModal(opts: ModalOptions) {
    const modal = await this.modalCtrl.create(opts)
    await modal.present()

    const { data } = await modal.onWillDismiss()
    if (data) return data
  }

  dismissModal(data?: any) {
    this.modalCtrl.dismiss(data)
  }

  //IMAGE
  async takeImage(promptLabelHeader: string) {

    return await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Prompt,
      promptLabelHeader,
      promptLabelPhoto: 'Selecciona una imagen',
      promptLabelPicture: 'Toma una foto'
    })
  }

}
