import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  ContactFormData,
  OrderItemSummary,
  OrderReceipt,
  OrderStatus,
  PaymentMethod,
  Product,
} from '../types/store';

export interface StoredContactTicket {
  ticketId: string;
  ownerId: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt: string;
}

function clampStr(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const displayName = clampStr(user.displayName || user.email?.split('@')[0] || 'Customer', 100);
      await setDoc(userRef, {
        displayName,
        role: 'customer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadUserWishlist(uid: string): Promise<string[]> {
  const path = `users/${uid}/wishlist`;
  try {
    const q = query(collection(db, 'users', uid, 'wishlist'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveWishlistItem(uid: string, productId: string): Promise<void> {
  const path = `users/${uid}/wishlist/${productId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'wishlist', productId), {
      productId: clampStr(productId, 64),
      ownerId: uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeWishlistItem(uid: string, productId: string): Promise<void> {
  const path = `users/${uid}/wishlist/${productId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'wishlist', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createOrderInFirestore(
  user: User,
  receipt: OrderReceipt
): Promise<void> {
  const orderPath = `orders/${receipt.orderNumber}`;
  try {
    const batch = writeBatch(db);
    const orderRef = doc(db, 'orders', receipt.orderNumber);

    const payload: Record<string, unknown> = {
      orderNumber: clampStr(receipt.orderNumber, 12),
      ownerId: user.uid,
      status: OrderStatus.CONFIRMED,
      customerName: clampStr(receipt.customerName, 120),
      email: clampStr(receipt.email, 160),
      phone: clampStr(receipt.phone, 24),
      shippingAddress: clampStr(receipt.shippingAddress, 300),
      paymentMethod: receipt.paymentMethod === PaymentMethod.COD ? 'COD' : 'CARD',
      subtotal: Math.max(0, Math.round(receipt.subtotal * 100) / 100),
      discount: Math.max(0, Math.round(receipt.discount * 100) / 100),
      shippingFee: Math.max(0, Math.round(receipt.shippingFee * 100) / 100),
      total: Math.max(0, Math.round(receipt.total * 100) / 100),
      itemCount: Math.max(1, Math.min(20, receipt.items.length)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (receipt.promoCode) {
      payload.promoCode = clampStr(receipt.promoCode, 20);
    }

    batch.set(orderRef, payload);

    receipt.items.slice(0, 20).forEach((item, index) => {
      const itemId = `item-${index + 1}`;
      const itemRef = doc(db, 'orders', receipt.orderNumber, 'items', itemId);
      batch.set(itemRef, {
        orderNumber: clampStr(receipt.orderNumber, 12),
        ownerId: user.uid,
        productId: clampStr(item.productId, 64),
        name: clampStr(item.name, 140),
        size: clampStr(item.size, 40),
        color: clampStr(item.color, 60),
        quantity: Math.max(1, Math.min(20, Math.floor(item.quantity))),
        unitPrice: Math.max(0, Math.round(item.unitPrice * 100) / 100),
        createdAt: serverTimestamp(),
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, orderPath);
  }
}

async function hydrateOrderReceipt(
  orderNumber: string,
  data: Record<string, unknown>
): Promise<OrderReceipt> {
  const itemsSnap = await getDocs(
    query(collection(db, 'orders', orderNumber, 'items'), limit(20))
  );
  const items: OrderItemSummary[] = itemsSnap.docs.map((itemDoc) => {
    const it = itemDoc.data();
    return {
      productId: String(it.productId ?? ''),
      name: String(it.name ?? ''),
      size: String(it.size ?? ''),
      color: String(it.color ?? ''),
      quantity: Number(it.quantity ?? 1),
      unitPrice: Number(it.unitPrice ?? 0),
    };
  });

  return {
    orderNumber: String(data.orderNumber ?? orderNumber),
    createdAt: toIsoString(data.createdAt),
    status: (data.status as OrderStatus) ?? OrderStatus.CONFIRMED,
    customerName: String(data.customerName ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    shippingAddress: String(data.shippingAddress ?? ''),
    paymentMethod:
      data.paymentMethod === 'COD' ? PaymentMethod.COD : PaymentMethod.CARD,
    ...(typeof data.promoCode === 'string' ? { promoCode: data.promoCode } : {}),
    subtotal: Number(data.subtotal ?? 0),
    discount: Number(data.discount ?? 0),
    shippingFee: Number(data.shippingFee ?? 0),
    total: Number(data.total ?? 0),
    items,
  };
}

export async function getOrderFromFirestore(
  orderNumber: string
): Promise<OrderReceipt | null> {
  const clean = orderNumber.trim().toUpperCase();
  const path = `orders/${clean}`;
  try {
    const snap = await getDoc(doc(db, 'orders', clean));
    if (!snap.exists()) return null;
    return await hydrateOrderReceipt(clean, snap.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listOrdersFromFirestore(
  uid: string,
  isAdminUser: boolean
): Promise<OrderReceipt[]> {
  const path = 'orders';
  try {
    const q = isAdminUser
      ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(25))
      : query(
          collection(db, 'orders'),
          where('ownerId', '==', uid),
          limit(20)
        );
    const snap = await getDocs(q);
    const results = await Promise.all(
      snap.docs.map((d) => hydrateOrderReceipt(d.id, d.data()))
    );
    return results.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatusInFirestore(
  orderNumber: string,
  status: OrderStatus
): Promise<void> {
  const path = `orders/${orderNumber}`;
  try {
    await updateDoc(doc(db, 'orders', orderNumber), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveNewsletterToFirestore(
  uid: string,
  email: string
): Promise<void> {
  const path = `newsletter/${uid}`;
  try {
    const ref = doc(db, 'newsletter', uid);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        email: clampStr(email.toLowerCase(), 160),
      });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        email: clampStr(email.toLowerCase(), 160),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveContactMessageToFirestore(
  user: User,
  ticketId: string,
  data: ContactFormData
): Promise<void> {
  const path = `contactMessages/${ticketId}`;
  try {
    const payload: Record<string, unknown> = {
      ticketId: clampStr(ticketId, 12),
      ownerId: user.uid,
      name: clampStr(data.name, 120),
      email: clampStr(data.email, 160),
      subject: clampStr(data.subject, 160),
      message: clampStr(data.message, 2000),
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (data.phone.trim()) {
      payload.phone = clampStr(data.phone, 24);
    }
    await setDoc(doc(db, 'contactMessages', ticketId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listContactMessagesFromFirestore(
  uid: string,
  isAdminUser: boolean
): Promise<StoredContactTicket[]> {
  const path = 'contactMessages';
  try {
    const q = isAdminUser
      ? query(
          collection(db, 'contactMessages'),
          orderBy('createdAt', 'desc'),
          limit(25)
        )
      : query(
          collection(db, 'contactMessages'),
          where('ownerId', '==', uid),
          limit(20)
        );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        ticketId: String(data.ticketId ?? d.id),
        ownerId: String(data.ownerId ?? ''),
        name: String(data.name ?? ''),
        email: String(data.email ?? ''),
        ...(typeof data.phone === 'string' ? { phone: data.phone } : {}),
        subject: String(data.subject ?? ''),
        message: String(data.message ?? ''),
        status: data.status === 'resolved' ? 'resolved' : 'open',
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateContactStatusInFirestore(
  ticketId: string,
  status: 'open' | 'resolved'
): Promise<void> {
  const path = `contactMessages/${ticketId}`;
  try {
    await updateDoc(doc(db, 'contactMessages', ticketId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function seedCatalogProductsToFirestore(
  products: Product[]
): Promise<number> {
  const path = 'products';
  try {
    const batch = writeBatch(db);
    products.slice(0, 10).forEach((p) => {
      const payload: Record<string, unknown> = {
        id: clampStr(p.id, 64),
        slug: clampStr(p.slug, 100),
        name: clampStr(p.name, 140),
        category: clampStr(p.category, 60),
        price: p.price,
        originalPrice: p.originalPrice,
        image: clampStr(p.image, 300),
        description: clampStr(p.description, 1000),
        fabric: clampStr(p.fabric, 200),
        care: clampStr(p.care, 300),
        sizes: p.sizes.slice(0, 10).map((s) => clampStr(s, 40)),
        colors: p.colors.slice(0, 10),
        featured: Boolean(p.featured),
        stockCount: Math.max(0, Math.floor(p.stockCount)),
        arrivalDate: clampStr(p.arrivalDate, 20),
      };
      if (p.tag) payload.tag = clampStr(p.tag, 40);
      batch.set(doc(db, 'products', p.id), payload);
    });
    await batch.commit();
    return Math.min(products.length, 10);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCatalogProductsFromFirestore(): Promise<Product[]> {
  const path = 'products';
  try {
    const snap = await getDocs(query(collection(db, 'products'), limit(50)));
    return snap.docs.map((d) => d.data() as Product);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
