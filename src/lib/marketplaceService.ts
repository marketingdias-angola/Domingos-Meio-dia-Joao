import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { SEED_BUSINESSES, SEED_PRODUCTS } from '../constants';
import type { AngolaLocation, Business, Category, Product, UserProfile } from '../types';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import { offlineCache } from './offlineCache';

function sanitizeString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function mapBusinessDoc(id: string, data: Record<string, unknown>): Business {
  return {
    id,
    businessName: String(data.businessName || ''),
    category: (data.category as Category) || 'Outros',
    whatsapp: String(data.whatsapp || ''),
    location: (data.location as AngolaLocation) || 'Luanda',
    description: String(data.description || ''),
    photo: String(data.photo || ''),
    ownerId: String(data.ownerId || ''),
  };
}

function mapProductDoc(id: string, data: Record<string, unknown>): Product {
  return {
    id,
    productName: String(data.productName || ''),
    price: Number(data.price || 0),
    photo: String(data.photo || ''),
    category: (data.category as Category) || 'Outros',
    description: String(data.description || ''),
    stock: Number(data.stock || 0),
    businessName: String(data.businessName || ''),
    businessId: String(data.businessId || ''),
    location: (data.location as AngolaLocation) || 'Luanda',
    whatsapp: String(data.whatsapp || ''),
    ownerId: String(data.ownerId || ''),
  };
}

async function ensureUserDoc(firebaseUser: User, explicitName?: string): Promise<UserProfile> {
  const uid = firebaseUser.uid;
  const email = sanitizeString(firebaseUser.email || '', 160);
  const fallbackName = email ? email.split('@')[0] : 'Comerciante';
  const name = sanitizeString(explicitName || firebaseUser.displayName || fallbackName, 100);
  const userPath = `users/${uid}`;

  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        email,
        name,
        ownerId: uid,
        createdAt: serverTimestamp(),
      });
      return { id: uid, email, name, ownerId: uid };
    }
    const existing = snap.data();
    return {
      id: uid,
      email: String(existing.email || email),
      name: String(existing.name || name),
      ownerId: uid,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export const marketplaceService = {
  // ---------- AUTENTICAÇÃO ----------
  async registerWithEmail(email: string, password: string, name: string): Promise<UserProfile> {
    const cleanEmail = sanitizeString(email.toLowerCase(), 160);
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    return await ensureUserDoc(cred.user, name);
  },

  async loginWithEmail(email: string, password: string): Promise<UserProfile> {
    const cleanEmail = sanitizeString(email.toLowerCase(), 160);
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    return await ensureUserDoc(cred.user);
  },

  async loginWithGoogle(): Promise<UserProfile> {
    const cred = await signInWithPopup(auth, googleProvider);
    return await ensureUserDoc(cred.user);
  },

  async syncCurrentUser(firebaseUser: User): Promise<UserProfile> {
    return await ensureUserDoc(firebaseUser);
  },

  async logout(): Promise<void> {
    await signOut(auth);
  },

  // ---------- PRODUTOS (PÚBLICO + OFFLINE) ----------
  async getAllProducts(isOnline: boolean): Promise<Product[]> {
    if (!isOnline) {
      const cached = offlineCache.getCachedProducts();
      return cached.length > 0 ? cached : SEED_PRODUCTS;
    }

    try {
      const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const remoteProducts = snapshot.docs.map((d) =>
        mapProductDoc(d.id, d.data() as Record<string, unknown>)
      );
      const combined = [...remoteProducts, ...SEED_PRODUCTS];
      offlineCache.saveProductsFeed(combined);
      return combined;
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
      const cached = offlineCache.getCachedProducts();
      return cached.length > 0 ? cached : SEED_PRODUCTS;
    }
  },

  async getAllBusinesses(isOnline: boolean): Promise<Business[]> {
    if (!isOnline) {
      const cached = offlineCache.getCachedBusinesses();
      return cached.length > 0 ? cached : SEED_BUSINESSES;
    }

    try {
      const q = query(collection(db, 'businesses'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const remote = snapshot.docs.map((d) =>
        mapBusinessDoc(d.id, d.data() as Record<string, unknown>)
      );
      const combined = [...remote, ...SEED_BUSINESSES];
      offlineCache.saveBusinesses(combined);
      return combined;
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
        handleFirestoreError(error, OperationType.LIST, 'businesses');
      }
      const cached = offlineCache.getCachedBusinesses();
      return cached.length > 0 ? cached : SEED_BUSINESSES;
    }
  },

  async getBusinessById(businessId: string, isOnline: boolean): Promise<Business | null> {
    const seed = SEED_BUSINESSES.find((b) => b.id === businessId);
    if (seed) return seed;

    if (!isOnline) {
      const cached = offlineCache.getCachedBusinesses();
      return cached.find((b) => b.id === businessId) || null;
    }

    try {
      const snap = await getDoc(doc(db, 'businesses', businessId));
      if (!snap.exists()) return null;
      return mapBusinessDoc(snap.id, snap.data() as Record<string, unknown>);
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
        handleFirestoreError(error, OperationType.GET, `businesses/${businessId}`);
      }
      const cached = offlineCache.getCachedBusinesses();
      return cached.find((b) => b.id === businessId) || null;
    }
  },

  async getProductsByBusiness(businessId: string, isOnline: boolean): Promise<Product[]> {
    const seedList = SEED_PRODUCTS.filter((p) => p.businessId === businessId);
    if (businessId.startsWith('seed_biz_')) {
      return seedList;
    }

    if (!isOnline) {
      const cached = offlineCache.getCachedProducts();
      return cached.filter((p) => p.businessId === businessId);
    }

    try {
      const q = query(collection(db, 'products'), where('businessId', '==', businessId));
      const snapshot = await getDocs(q);
      return snapshot.docs.map((d) =>
        mapProductDoc(d.id, d.data() as Record<string, unknown>)
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
        handleFirestoreError(error, OperationType.LIST, 'products');
      }
      const cached = offlineCache.getCachedProducts();
      return cached.filter((p) => p.businessId === businessId);
    }
  },

  async getBusinessByOwner(ownerId: string): Promise<Business | null> {
    try {
      const q = query(collection(db, 'businesses'), where('ownerId', '==', ownerId));
      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;
      const first = snapshot.docs[0];
      return mapBusinessDoc(first.id, first.data() as Record<string, unknown>);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'businesses');
    }
  },

  // ---------- ESCRITA AUTENTICADA ----------
  async createBusiness(input: {
    businessName: string;
    category: Category;
    whatsapp: string;
    location: AngolaLocation;
    description: string;
    photo: string;
    ownerId: string;
  }): Promise<Business> {
    const newRef = doc(collection(db, 'businesses'));
    const payload = {
      businessName: sanitizeString(input.businessName, 100),
      category: input.category,
      whatsapp: sanitizeString(input.whatsapp, 24),
      location: input.location,
      description: sanitizeString(input.description, 800),
      photo: sanitizeString(input.photo, 700000),
      ownerId: input.ownerId,
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(newRef, payload);
      return {
        id: newRef.id,
        businessName: payload.businessName,
        category: payload.category,
        whatsapp: payload.whatsapp,
        location: payload.location,
        description: payload.description,
        photo: payload.photo,
        ownerId: payload.ownerId,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `businesses/${newRef.id}`);
    }
  },

  async updateBusiness(
    businessId: string,
    input: {
      businessName: string;
      category: Category;
      whatsapp: string;
      location: AngolaLocation;
      description: string;
      photo: string;
    }
  ): Promise<Business> {
    const bizRef = doc(db, 'businesses', businessId);
    const updates = {
      businessName: sanitizeString(input.businessName, 100),
      category: input.category,
      whatsapp: sanitizeString(input.whatsapp, 24),
      location: input.location,
      description: sanitizeString(input.description, 800),
      photo: sanitizeString(input.photo, 700000),
      updatedAt: serverTimestamp(),
    };

    try {
      await updateDoc(bizRef, updates);

      // Sincroniza nome, localização e WhatsApp nos produtos deste negócio
      const q = query(collection(db, 'products'), where('businessId', '==', businessId));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((prodDoc) => {
          batch.update(prodDoc.ref, {
            businessName: updates.businessName,
            location: updates.location,
            whatsapp: updates.whatsapp,
            updatedAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }

      const fresh = await getDoc(bizRef);
      return mapBusinessDoc(fresh.id, fresh.data() as Record<string, unknown>);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `businesses/${businessId}`);
    }
  },

  async createProduct(input: {
    productName: string;
    price: number;
    photo: string;
    category: Category;
    description: string;
    stock: number;
    business: Business;
    ownerId: string;
  }): Promise<Product> {
    const newRef = doc(collection(db, 'products'));
    const safePrice = Math.max(1, Math.min(1000000000, Math.round(input.price)));
    const safeStock = Math.max(0, Math.min(1000000, Math.round(input.stock)));

    const payload = {
      productName: sanitizeString(input.productName, 120),
      price: safePrice,
      photo: sanitizeString(input.photo, 700000),
      category: input.category,
      description: sanitizeString(input.description, 1200),
      stock: safeStock,
      businessName: sanitizeString(input.business.businessName, 100),
      businessId: input.business.id,
      location: input.business.location,
      whatsapp: sanitizeString(input.business.whatsapp, 24),
      ownerId: input.ownerId,
      createdAt: serverTimestamp(),
    };

    try {
      await setDoc(newRef, payload);
      return {
        id: newRef.id,
        productName: payload.productName,
        price: payload.price,
        photo: payload.photo,
        category: payload.category,
        description: payload.description,
        stock: payload.stock,
        businessName: payload.businessName,
        businessId: payload.businessId,
        location: payload.location,
        whatsapp: payload.whatsapp,
        ownerId: payload.ownerId,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `products/${newRef.id}`);
    }
  },

  async updateProduct(
    productId: string,
    input: {
      productName: string;
      price: number;
      photo: string;
      category: Category;
      description: string;
      stock: number;
    }
  ): Promise<void> {
    const prodRef = doc(db, 'products', productId);
    const safePrice = Math.max(1, Math.min(1000000000, Math.round(input.price)));
    const safeStock = Math.max(0, Math.min(1000000, Math.round(input.stock)));

    const updates = {
      productName: sanitizeString(input.productName, 120),
      price: safePrice,
      photo: sanitizeString(input.photo, 700000),
      category: input.category,
      description: sanitizeString(input.description, 1200),
      stock: safeStock,
      updatedAt: serverTimestamp(),
    };

    try {
      await updateDoc(prodRef, updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${productId}`);
    }
  },

  async deleteProduct(productId: string): Promise<void> {
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
    }
  },
};
