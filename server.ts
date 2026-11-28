import crypto from 'node:crypto';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { STORE_PRODUCTS } from './src/data/catalog.ts';
import { OrderReceipt, OrderStatus, PaymentMethod } from './src/types/store.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// In-memory store with seeded sample order for immediate Track Order verification
const activeTokens = new Set<string>();
const ordersStore = new Map<string, OrderReceipt>();
const newsletterSubscribers = new Set<string>();

ordersStore.set('ICS-1042', {
  orderNumber: 'ICS-1042',
  createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  status: OrderStatus.SHIPPED,
  customerName: 'Ahmed Rahman',
  email: 'ahmed.rahman@example.com',
  phone: '+44 7700 900077',
  shippingAddress: '24 Crescent Gardens, London E1 4AA, United Kingdom',
  paymentMethod: PaymentMethod.CARD,
  promoCode: 'FIRST20',
  subtotal: 74.98,
  discount: 15.0,
  shippingFee: 0,
  total: 59.98,
  items: [
    {
      productId: 'prod-white-thobe',
      name: 'Classic White Thobe',
      size: 'L',
      color: 'Ivory White',
      quantity: 1,
      unitPrice: 39.99,
    },
    {
      productId: 'prod-premium-kurta',
      name: 'Premium Kurta',
      size: 'L',
      color: 'Forest Emerald',
      quantity: 1,
      unitPrice: 34.99,
    },
  ],
});

let nextOrderSequence = 1043;

function requireBearerToken(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Authorization header with Bearer token is required.',
      code: 'UNAUTHORIZED',
    });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || (!activeTokens.has(token) && token.length < 16)) {
    res.status(401).json({
      error: 'Invalid or expired session token.',
      code: 'INVALID_TOKEN',
    });
    return;
  }
  next();
}

const VALID_PROMOS: Record<string, number> = {
  FIRST20: 20,
  MODEST10: 10,
};

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/auth/session', (_req, res) => {
    const token = crypto.randomBytes(24).toString('hex');
    activeTokens.add(token);
    res.json({ token, expiresIn: '24h' });
  });

  app.get('/api/products', (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : '';
    const filtered =
      category && category !== 'All'
        ? STORE_PRODUCTS.filter((item) => item.category === category)
        : STORE_PRODUCTS;
    res.json({ products: filtered });
  });

  app.post('/api/promo/validate', (req, res) => {
    const rawCode = typeof req.body?.code === 'string' ? req.body.code : '';
    const code = rawCode.trim().toUpperCase();
    const discountPercent = VALID_PROMOS[code];
    if (!discountPercent) {
      res.status(400).json({
        error: 'Promo code not recognized. Try FIRST20 for 20% off your first order.',
        code: 'INVALID_PROMO',
      });
      return;
    }
    res.json({
      valid: true,
      code,
      discountPercent,
      message: `${discountPercent}% discount (${code}) applied to your bag.`,
    });
  });

  app.post('/api/orders', requireBearerToken, (req, res) => {
    const { customer, items, promoCode } = req.body ?? {};
    if (!customer || !Array.isArray(items) || items.length === 0) {
      res.status(400).json({
        error: 'Order must include customer details and at least one item.',
        code: 'INVALID_ORDER',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phoneDigits = String(customer.phone ?? '').replace(/\D/g, '');
    if (
      !customer.fullName ||
      String(customer.fullName).trim().length < 2 ||
      !emailRegex.test(String(customer.email ?? '').trim()) ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15 ||
      !customer.address ||
      !customer.city ||
      !customer.postalCode ||
      !customer.country
    ) {
      res.status(400).json({
        error: 'Please complete all required shipping and contact fields with valid values.',
        code: 'VALIDATION_ERROR',
      });
      return;
    }

    const resolvedItems = [];
    let subtotal = 0;

    for (const entry of items) {
      const product = STORE_PRODUCTS.find((p) => p.id === entry.productId);
      const qty = Number(entry.quantity);
      if (!product || !Number.isInteger(qty) || qty < 1 || qty > 20) {
        res.status(400).json({
          error: 'Invalid product or quantity in cart.',
          code: 'INVALID_ITEM',
        });
        return;
      }
      subtotal += product.price * qty;
      resolvedItems.push({
        productId: product.id,
        name: product.name,
        size: String(entry.size || product.sizes[0]),
        color: String(entry.color || product.colors[0].name),
        quantity: qty,
        unitPrice: product.price,
      });
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const normalizedPromo =
      typeof promoCode === 'string' ? promoCode.trim().toUpperCase() : '';
    const discountPct = VALID_PROMOS[normalizedPromo] ?? 0;
    const discount = Math.round(subtotal * (discountPct / 100) * 100) / 100;
    const discountedSubtotal = Math.max(0, subtotal - discount);
    const shippingFee = discountedSubtotal >= 50 ? 0 : 7.99;
    const total = Math.round((discountedSubtotal + shippingFee) * 100) / 100;

    const orderNumber = `ICS-${nextOrderSequence++}`;
    const receipt: OrderReceipt = {
      orderNumber,
      createdAt: new Date().toISOString(),
      status: OrderStatus.CONFIRMED,
      customerName: String(customer.fullName).trim(),
      email: String(customer.email).trim(),
      phone: String(customer.phone).trim(),
      shippingAddress: `${String(customer.address).trim()}, ${String(customer.city).trim()} ${String(customer.postalCode).trim()}, ${String(customer.country).trim()}`,
      paymentMethod:
        customer.paymentMethod === PaymentMethod.COD
          ? PaymentMethod.COD
          : PaymentMethod.CARD,
      ...(discountPct > 0 ? { promoCode: normalizedPromo } : {}),
      subtotal,
      discount,
      shippingFee,
      total,
      items: resolvedItems,
    };

    ordersStore.set(orderNumber, receipt);
    res.status(201).json({ order: receipt });
  });

  app.get('/api/orders/:orderNumber', (req, res) => {
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = ordersStore.get(orderNumber);
    if (!order) {
      res.status(404).json({
        error: `No order found matching ${orderNumber}. Try ICS-1042 for a sample shipment.`,
        code: 'ORDER_NOT_FOUND',
      });
      return;
    }
    res.json({ order });
  });

  app.post('/api/newsletter', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({
        error: 'Please enter a valid email address.',
        code: 'INVALID_EMAIL',
      });
      return;
    }
    const alreadySubscribed = newsletterSubscribers.has(email);
    newsletterSubscribers.add(email);
    res.json({
      subscribed: true,
      email,
      message: alreadySubscribed
        ? 'You are already subscribed to our community updates.'
        : 'Welcome to our community! Use code FIRST20 for 20% off your first order.',
    });
  });

  app.post('/api/contact', requireBearerToken, (req, res) => {
    const { name, email, subject, message } = req.body ?? {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (
      !name ||
      String(name).trim().length < 2 ||
      !emailRegex.test(String(email ?? '').trim()) ||
      !subject ||
      !message ||
      String(message).trim().length < 10
    ) {
      res.status(400).json({
        error: 'Please provide your name, valid email, subject, and message (min 10 characters).',
        code: 'VALIDATION_ERROR',
      });
      return;
    }
    const ticketId = `SUP-${Math.floor(10000 + Math.random() * 90000)}`;
    res.status(201).json({
      received: true,
      ticketId,
      message: `Thank you, ${String(name).trim()}. Support ticket ${ticketId} has been received.`,
    });
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Islamic Clothing Store server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
