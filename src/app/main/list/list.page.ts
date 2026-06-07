import { UtilsService } from './../../services/utils-service';
import { Component, inject, OnInit } from '@angular/core';
import { orderBy } from '@angular/fire/firestore';
import { IProduct } from 'src/app/models/iproduct';
import { IUser } from 'src/app/models/iuser';
import { FirebaseService } from 'src/app/services/firebase-service';
import { AddUpdateComponent } from 'src/app/shared/components/add-update/add-update.component';

@Component({
  selector: 'app-list',
  templateUrl: './list.page.html',
  styleUrls: ['./list.page.scss'],
  standalone: false
})
export class ListPage {
  products: IProduct[] = []
  loading: boolean = false

  firebaseSrv = inject(FirebaseService)
  utilsSrv = inject(UtilsService)

  user(): IUser {
    return this.utilsSrv.getFromLocalStorage('user') as IUser
  }

  doRefresh(event: any) {
    setTimeout(() => {
      this.getProducts()
      event.target.complete()
    }, 2000)
  }

  ionViewWillEnter() {
    this.getProducts()
  }

  async addUpdateProduct(product?: IProduct) {
    let success = await this.utilsSrv.showModal({
      component: AddUpdateComponent,
      cssClass: 'add-update-modal',
      componentProps: { product: product }
    })
    if (success) this.getProducts()
  }

  getProducts() {
    let path = `users/${this.user().uid}/products`
    this.loading = true
    let query = [
      orderBy('soldUnits', 'desc')
    ]
    let sub = this.firebaseSrv.getCollectionData(path, query).subscribe({
      next: (res: any) => {
        this.products = res
        this.loading = false
        sub.unsubscribe
      }
    })
  }
  async deleteProduct(product: IProduct) {
    const ok = window.confirm(`¿Eliminar "${product.name ?? 'este producto'}"?`);
    if (!ok) return;

    this.loading = true;

    const uid = this.user().uid;
    const docPath = `users/${uid}/products/${product.id}`;
    const imageRef = (product as any).imagePath ?? (product as any).imageUrl ?? '';

    try {
      await this.firebaseSrv.deleteFileAndDocument(imageRef, docPath);
      this.products = this.products.filter(p => p.id !== product.id);
      this.utilsSrv.showToast({
        message: 'Producto eliminado',
        color: 'success'
      });
    } catch (e) {
      console.error(e);
      this.utilsSrv.showToast({
        message: 'No se pudo eliminar el producto',
        color: 'danger'
      });
    } finally {
      this.loading = false;
    }
  }

}

