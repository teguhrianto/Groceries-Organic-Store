import {
  getProductById,
  type Order,
  type OrderItem,
  type OrderStatus,
  type ShippingAddress,
  type TrackingStop,
} from "@freshcery/core";

export interface AccountPreferences {
  newsletter: boolean;
  orderUpdates: boolean;
  sms: boolean;
}

export interface AccountProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: ShippingAddress;
  joinedAt: string;
  preferences: AccountPreferences;
}

export interface StoredOrder extends Order {
  ownerEmail: string;
}

export type AccountStatus = "loading" | "guest" | "authenticated";

export interface AccountState {
  status: AccountStatus;
  user: AccountProfile | null;
  orders: StoredOrder[];
}

export interface AuthResult {
  ok: boolean;
  user?: AccountProfile;
  error?: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

export const DEMO_EMAIL = "demo@freshcery.example";
export const DEMO_PASSWORD = "harvest";

const USERS_KEY = "freshcery.accounts.v1";
const SESSION_KEY = "freshcery.account.session.v1";
const ORDERS_KEY = "freshcery.account.orders.v1";

const defaultAddress: ShippingAddress = {
  line1: "14 Orchard Lane",
  city: "Bristol",
  postcode: "BS1 4QA",
  country: "United Kingdom",
};

function getStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function readJson<T>(key: string, fallback: T): T {
  const storage = getStorage();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage can be blocked or full; the UI still works in memory.
  }
}

function readUsers(): AccountProfile[] {
  const users = readJson<AccountProfile[]>(USERS_KEY, []);
  return Array.isArray(users) ? users.filter((user) => user?.email) : [];
}

function writeUsers(users: AccountProfile[]): void {
  writeJson(USERS_KEY, users);
}

function readSession(): string | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    return storage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

function writeSession(email: string | null): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    if (email) storage.setItem(SESSION_KEY, email);
    else storage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

function readOrders(): StoredOrder[] {
  const orders = readJson<StoredOrder[]>(ORDERS_KEY, []);
  return Array.isArray(orders) ? orders.filter((order) => order?.id && order?.number) : [];
}

function writeOrders(orders: StoredOrder[]): void {
  writeJson(ORDERS_KEY, orders);
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatAddress(address: ShippingAddress): string {
  return [address.line1, address.line2, address.city, address.postcode, address.country]
    .filter(Boolean)
    .join(", ");
}

export function formatOrderDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function formatOrderDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function loadAccountState(): AccountState {
  const users = readUsers();
  const email = readSession();
  const user = email ? users.find((item) => item.email === email) ?? null : null;
  if (!user) return { status: "guest", user: null, orders: [] };
  return {
    status: "authenticated",
    user,
    orders: ordersFor(user.email),
  };
}

export function ordersFor(email: string): StoredOrder[] {
  return readOrders()
    .filter((order) => order.ownerEmail === email)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function orderFor(email: string, id: string): StoredOrder | undefined {
  return readOrders().find((order) => order.ownerEmail === email && order.id === id);
}

export function addOrder(order: Order): void {
  const email = readSession();
  if (!email) return;
  const orders = readOrders();
  if (orders.some((item) => item.id === order.id)) return;
  writeOrders([{ ...order, ownerEmail: email }, ...orders]);
}

export function updateProfile(patch: Partial<AccountProfile>): AccountProfile | null {
  const email = readSession();
  if (!email) return null;
  const users = readUsers();
  const index = users.findIndex((user) => user.email === email);
  const current = users[index];
  if (!current) return null;
  const next: AccountProfile = {
    ...current,
    ...patch,
    email: current.email,
    address: { ...current.address, ...(patch.address ?? {}) },
    preferences: { ...current.preferences, ...(patch.preferences ?? {}) },
  };
  users[index] = next;
  writeUsers(users);
  return next;
}

export function login(emailInput: string, password: string): AuthResult {
  const email = normalizeEmail(emailInput);
  if (!email || !password) return { ok: false, error: "Enter your email and password." };
  if (email === DEMO_EMAIL) ensureDemoAccount();
  const user = readUsers().find((item) => item.email === email);
  if (!user) {
    return { ok: false, error: "No account with that email. Create one first, or use the demo account." };
  }
  writeSession(email);
  return { ok: true, user };
}

export function register(input: RegisterInput): AuthResult {
  const email = normalizeEmail(input.email);
  if (!input.name.trim()) return { ok: false, error: "Please add your name." };
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (input.password.length < 6) {
    return { ok: false, error: "Use at least 6 characters for your password." };
  }
  const users = readUsers();
  if (users.some((user) => user.email === email)) {
    return { ok: false, error: "An account with that email already exists. Sign in instead." };
  }
  const user: AccountProfile = {
    id: `usr_${Date.now().toString(36)}`,
    name: input.name.trim(),
    email,
    phone: input.phone?.trim() ?? "",
    address: { ...defaultAddress },
    joinedAt: new Date().toISOString(),
    preferences: { newsletter: true, orderUpdates: true, sms: false },
  };
  users.push(user);
  writeUsers(users);
  writeSession(email);
  return { ok: true, user };
}

export function logout(): void {
  writeSession(null);
}

export function deleteDemoData(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(USERS_KEY);
    storage.removeItem(ORDERS_KEY);
    storage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

/* ------------------------------------------------------------------ *
 * Demo seed for the complete account/tracking UI.
 * ------------------------------------------------------------------ */

function orderItem(productId: string, quantity: number): OrderItem {
  const product = getProductById(productId);
  if (!product) throw new Error(`Missing demo product ${productId}`);
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    image: product.image,
    unit: product.unit,
    quantity,
    unitPriceCents: product.priceCents,
    lineTotalCents: product.priceCents * quantity,
  };
}

function collection(items: Array<[string, number]>) {
  const lines = items.map(([id, quantity]) => orderItem(id, quantity));
  const subtotalCents = lines.reduce((total, line) => total + line.lineTotalCents, 0);
  const deliveryCents = subtotalCents >= 6000 ? 0 : 590;
  return { lines, subtotalCents, deliveryCents, totalCents: subtotalCents + deliveryCents };
}

function daysAgo(days: number, hour = 10): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

function todayAt(hour: number, minute = 0): Date {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date;
}

function tomorrowAt(hour: number, minute = 0): Date {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function demoOrders(): StoredOrder[] {
  const address = { ...defaultAddress };
  const customer = { name: "Maya Chen", email: DEMO_EMAIL, phone: "+44 7700 900 123" };

  const active = collection([
    ["p-heirloom-tomatoes", 2],
    ["p-country-sourdough", 1],
    ["p-pasture-eggs", 1],
  ]);
  const activeCreated = daysAgo(1, 18);
  const activeStops: TrackingStop[] = [
    {
      id: "confirmed",
      label: "Order confirmed",
      detail: "We sent your harvest list to the growers.",
      at: daysAgo(1, 18).toISOString(),
      status: "complete",
    },
    {
      id: "packed",
      label: "Packed at the farm",
      detail: "Cedar Grove packed your crate at 6:45am.",
      at: todayAt(6, 45).toISOString(),
      status: "complete",
    },
    {
      id: "depot",
      label: "At the Bristol depot",
      detail: "Sorted onto route 4.",
      at: todayAt(8, 10).toISOString(),
      status: "complete",
    },
    {
      id: "out",
      label: "Out for delivery",
      detail: "Sam is on the way with 6 stops before you.",
      at: todayAt(9, 25).toISOString(),
      status: "current",
    },
    {
      id: "delivered",
      label: "Delivered",
      detail: "Estimated between 11:30 and 12:00.",
      status: "upcoming",
    },
  ];

  const activeOrder: StoredOrder = {
    id: "ord_demo_active",
    number: "FR-4821",
    status: "out-for-delivery",
    currency: "USD",
    items: active.lines,
    subtotalCents: active.subtotalCents,
    deliveryCents: active.deliveryCents,
    totalCents: active.totalCents,
    createdAt: activeCreated.toISOString(),
    updatedAt: todayAt(9, 25).toISOString(),
    estimatedDeliveryAt: todayAt(11, 30).toISOString(),
    customer,
    shippingAddress: address,
    deliveryWindow: {
      id: "morning",
      label: "Today, 9am – 12pm",
      date: todayAt(9).toISOString(),
      start: "09:00",
      end: "12:00",
    },
    paymentMethod: "card",
    notes: "Leave the crate by the blue door if we are out.",
    events: [
      {
        status: "confirmed",
        at: activeCreated.toISOString(),
        label: "Order placed",
        note: "We sent the harvest list to your growers.",
      },
      {
        status: "packed",
        at: todayAt(6, 45).toISOString(),
        label: "Packed at Cedar Grove",
        note: "Three items packed into one returnable crate.",
      },
      {
        status: "out-for-delivery",
        at: todayAt(9, 25).toISOString(),
        label: "Out for delivery",
        note: "Sam is on route 4. You are stop 4 of 7.",
      },
    ],
    tracking: {
      carrier: "Freshcery own fleet",
      number: "TRK-4821-BRS",
      driverName: "Sam Okafor",
      driverVehicle: "Electric van · FR-02",
      progress: 68,
      stops: activeStops,
    },
    ownerEmail: DEMO_EMAIL,
  };

  const delivered = collection([
    ["p-strawberries", 1],
    ["p-blueberries", 1],
    ["p-whole-milk", 1],
  ]);
  const deliveredOrder: StoredOrder = {
    id: "ord_demo_delivered",
    number: "FR-4756",
    status: "delivered",
    currency: "USD",
    items: delivered.lines,
    subtotalCents: delivered.subtotalCents,
    deliveryCents: delivered.deliveryCents,
    totalCents: delivered.totalCents,
    createdAt: daysAgo(12, 9).toISOString(),
    updatedAt: daysAgo(11, 10).toISOString(),
    estimatedDeliveryAt: daysAgo(11, 10).toISOString(),
    deliveredAt: daysAgo(11, 10).toISOString(),
    customer,
    shippingAddress: address,
    deliveryWindow: {
      id: "morning",
      label: "Delivered 8am – 12pm",
      date: daysAgo(11, 8).toISOString(),
      start: "08:00",
      end: "12:00",
    },
    paymentMethod: "card",
    events: [
      {
        status: "confirmed",
        at: daysAgo(12, 9).toISOString(),
        label: "Order placed",
      },
      {
        status: "delivered",
        at: daysAgo(11, 10).toISOString(),
        label: "Delivered",
        note: "Left in the porch. Crate collected on the next order.",
      },
    ],
    tracking: {
      carrier: "Freshcery own fleet",
      number: "TRK-4756-BRS",
      driverName: "Sam Okafor",
      driverVehicle: "Electric van · FR-02",
      progress: 100,
      stops: [
        { id: "confirmed", label: "Order confirmed", status: "complete", at: daysAgo(12, 9).toISOString() },
        { id: "packed", label: "Packed at the farm", status: "complete", at: daysAgo(11, 6, ).toISOString() },
        { id: "out", label: "Out for delivery", status: "complete", at: daysAgo(11, 9).toISOString() },
        { id: "delivered", label: "Delivered", status: "complete", at: daysAgo(11, 10).toISOString() },
      ],
    },
    ownerEmail: DEMO_EMAIL,
  };

  const earlier = collection([
    ["p-hass-avocados", 2],
    ["p-meyer-lemons", 1],
    ["p-country-sourdough", 1],
  ]);
  const earlierOrder: StoredOrder = {
    id: "ord_demo_earlier",
    number: "FR-4612",
    status: "delivered",
    currency: "USD",
    items: earlier.lines,
    subtotalCents: earlier.subtotalCents,
    deliveryCents: earlier.deliveryCents,
    totalCents: earlier.totalCents,
    createdAt: daysAgo(31, 14).toISOString(),
    updatedAt: daysAgo(30, 11).toISOString(),
    estimatedDeliveryAt: daysAgo(30, 11).toISOString(),
    deliveredAt: daysAgo(30, 11).toISOString(),
    customer,
    shippingAddress: address,
    deliveryWindow: {
      id: "evening",
      label: "Delivered 4pm – 8pm",
      date: daysAgo(30, 16).toISOString(),
      start: "16:00",
      end: "20:00",
    },
    paymentMethod: "cash",
    events: [
      { status: "confirmed", at: daysAgo(31, 14).toISOString(), label: "Order placed" },
      { status: "delivered", at: daysAgo(30, 11).toISOString(), label: "Delivered" },
    ],
    tracking: {
      carrier: "Freshcery own fleet",
      number: "TRK-4612-BRS",
      progress: 100,
      stops: [
        { id: "confirmed", label: "Order confirmed", status: "complete", at: daysAgo(31, 14).toISOString() },
        { id: "delivered", label: "Delivered", status: "complete", at: daysAgo(30, 11).toISOString() },
      ],
    },
    ownerEmail: DEMO_EMAIL,
  };

  return [activeOrder, deliveredOrder, earlierOrder];
}

function ensureDemoAccount(): void {
  const users = readUsers();
  if (!users.some((user) => user.email === DEMO_EMAIL)) {
    users.push({
      id: "usr_demo",
      name: "Maya Chen",
      email: DEMO_EMAIL,
      phone: "+44 7700 900 123",
      address: { ...defaultAddress },
      joinedAt: "2024-03-18T10:00:00.000Z",
      preferences: { newsletter: true, orderUpdates: true, sms: true },
    });
    writeUsers(users);
  }

  const orders = readOrders();
  if (!orders.some((order) => order.ownerEmail === DEMO_EMAIL)) {
    writeOrders([...demoOrders(), ...orders]);
  }
}

export { tomorrowAt };
export type { OrderStatus };
