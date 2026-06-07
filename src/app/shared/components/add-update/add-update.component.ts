import { Component, inject, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { IProduct } from 'src/app/models/iproduct';
import { IUser } from 'src/app/models/iuser';
import { FirebaseService } from 'src/app/services/firebase-service';
import { UtilsService } from 'src/app/services/utils-service';

@Component({
  selector: 'app-add-update',
  templateUrl: './add-update.component.html',
  styleUrls: ['./add-update.component.scss'],
  standalone: false
})
export class AddUpdateComponent implements OnInit {
  @Input() product: IProduct
  form = new FormGroup({
    id: new FormControl(''),
    image: new FormControl('', Validators.required),
    name: new FormControl('', [Validators.required, Validators.minLength(4)]),
    price: new FormControl(0, [Validators.required, Validators.min(0)]),
    soldUnits: new FormControl(0, [Validators.required, Validators.min(0)]),
  })
  firebaseSrv = inject(FirebaseService)
  utilsSrv = inject(UtilsService)

  user = {} as IUser

  constructor() {
    this.product = { id: '', image: '', name: '', price: 0, soldUnits: 0 }
  }

  ngOnInit() {
    this.user = this.utilsSrv.getFromLocalStorage('user') as IUser
    if (this.product) this.form.setValue(this.product)
  }

  async takeImage() {
    const imageUrl = (await this.utilsSrv.takeImage('Imagen del Producto')).dataUrl
    if (imageUrl) this.form.controls.image.setValue(imageUrl)
  }

  submit() {
    if (this.form.valid) {
      if (this.product) this.updateProduct()
      else this.createProduct()
    }
  }

  async updateProduct() {
    let path = `users/${this.user.uid}/products/${this.product?.id}`
    const loading = await this.utilsSrv.showLoading()
    loading.present()

    if (this.form.value.image !== this.product.image) {
      let dataUrl = this.form.value.image
      let imagePath = await this.firebaseSrv.getFilePath(this.product.image)
      let imageUrl = await this.firebaseSrv.uploadImage(imagePath, dataUrl as string)
      this.form.controls.image.setValue(imageUrl)
    }
    delete this.form.value.id
    this.firebaseSrv.updateDocument(path, this.form.value).then(async res => {
      this.utilsSrv.dismissModal({ succes: true })
      this.utilsSrv.showToast({
        message: 'Actualización exitosa',
        color: 'primary',
        duration: 2000,
        position: 'middle',
        icon: 'person-circle-outline'
      })
    }).catch(err => {
      this.utilsSrv.showToast({
        message: err.message,
        color: 'danger',
        duration: 2000,
        position: 'top',
        icon: 'alert-circle-outline'
      })
    }).finally(() => {
      loading.dismiss()
    })
  }

  async createProduct() {
    let path = `users/${this.user.uid}/products`
    const loading = await this.utilsSrv.showLoading()
    loading.present()

    let dataUrl = this.form.value.image
    let imagePath = `${this.user.uid}/${Date.now()}`
    let imageUrl = await this.firebaseSrv.uploadImage(imagePath, dataUrl as string)

    this.form.controls.image.setValue(imageUrl)
    delete this.form.value.id

    this.firebaseSrv.addDocument(path, this.form.value).then(async res => {
      this.utilsSrv.dismissModal({ succes: true })
      this.utilsSrv.showToast({
        message: 'Registro exitoso',
        color: 'primary',
        duration: 2000,
        position: 'middle',
        icon: 'person-circle-outline'
      })
    }).catch(err => {
      this.utilsSrv.showToast({
        message: err.message,
        color: 'danger',
        duration: 2000,
        position: 'top',
        icon: 'alert-circle-outline'
      })
    }).finally(() => {
      loading.dismiss()
    })
  }

  setNumberInputs() {
    let { soldUnits, price } = this.form.controls
    //if(soldUnits.value) soldUnits.setValue(parseFloat(soldUnits.value))
  }

}
