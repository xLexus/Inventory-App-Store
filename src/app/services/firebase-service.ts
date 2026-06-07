import { inject, Injectable, NgZone } from '@angular/core';
// 🔐 AUTENTICACIÓN
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { Auth } from '@angular/fire/auth';
import { IUser } from '../models/iuser';

// 💾 BASE DE DATOS (Firestore)
import {
  Firestore,
  setDoc,
  doc,
  getDoc,
  updateDoc,
  collection,
  deleteDoc,
  addDoc,
  query,
  collectionData,
  QueryConstraint
} from '@angular/fire/firestore';

// 🖼️ STORAGE
import {
  getStorage,
  ref,
  uploadString,
  getDownloadURL,
  deleteObject
} from '@angular/fire/storage';

import { UtilsService } from './utils-service';

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  // 🔧 Inyecciones
  auth = inject(Auth);
  firestore = inject(Firestore);
  utilsSrv = inject(UtilsService);
  zone = inject(NgZone);

  // ==========================
  // 🔐 AUTENTICACIÓN
  // ==========================

  signIn(user: IUser) {
    return signInWithEmailAndPassword(this.auth, user.email, user.password);
  }

  signUp(user: IUser) {
    return createUserWithEmailAndPassword(this.auth, user.email, user.password);
  }

  updateUser(displayName: string) {
    const user = this.auth.currentUser;
    if (!user) throw new Error('No existe usuario autenticado');
    return updateProfile(user, { displayName });
  }

  sendRecoveryEmail(email: string) {
    return sendPasswordResetEmail(this.auth, email);
  }

  signOut() {
    this.auth.signOut();
    localStorage.removeItem('user');
    this.utilsSrv.routerLink('/auth');
  }

  // ==========================
  // 💾 BASE DE DATOS (Firestore)
  // ==========================

  setDocument(path: string, data: any) {
    return setDoc(doc(this.firestore, path), data);
  }

  async getDocument(path: string) {
    return (await getDoc(doc(this.firestore, path))).data();
  }

  // ✅ CORREGIDO: ejecuta dentro de Angular Zone
  getCollectionData(path: string, collectionQuery?: QueryConstraint[]) {
    const ref = collection(this.firestore, path);
    const q = collectionQuery ? query(ref, ...collectionQuery) : ref;

    // AngularFire recomienda ejecutar streams dentro de la zona de Angular
    return this.zone.run(() => collectionData(q, { idField: 'id' }));
  }

  updateDocument(path: string, data: any) {
    return updateDoc(doc(this.firestore, path), data);
  }

  deleteDocument(path: string) {
    return deleteDoc(doc(this.firestore, path));
  }

  addDocument(path: string, data: any) {
    return addDoc(collection(this.firestore, path), data);
  }

  // ==========================
  // 🖼️ STORAGE (Archivos / Imágenes)
  // ==========================

  async uploadImage(path: string, data_url: string) {
    const storage = getStorage();
    const storageRef = ref(storage, path);

    await uploadString(storageRef, data_url, 'data_url');
    return getDownloadURL(storageRef);
  }

  async getFilePath(url: string) {
    const storage = getStorage();
    return ref(storage, url).fullPath;
  }

  deleteFile(path: string) {
    const storage = getStorage();
    return deleteObject(ref(storage, path));
  }
  async deleteFileAndDocument(filePathOrUrl: string | null | undefined, docPath: string) {
    try {
      if (filePathOrUrl) {
        await this.deleteFile(filePathOrUrl);
      }
    } catch (e) {
      // Si falla el borrado del archivo, igual intentamos borrar el documento
      console.warn('No se pudo eliminar el archivo de Storage:', e);
    } finally {
      await this.deleteDocument(docPath);
    }
  }
}
