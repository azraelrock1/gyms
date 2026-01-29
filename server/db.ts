import { eq, and, desc, gte, lte, sql, count, sum } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  gymSettings, InsertGymSettings, GymSettings,
  membershipPlans, InsertMembershipPlan, MembershipPlan,
  memberships, InsertMembership, Membership,
  instructors, InsertInstructor, Instructor,
  classes, InsertClass, Class,
  classSchedules, InsertClassSchedule, ClassSchedule,
  classBookings, InsertClassBooking, ClassBooking,
  productCategories, InsertProductCategory, ProductCategory,
  products, InsertProduct, Product,
  cartItems, InsertCartItem, CartItem,
  orders, InsertOrder, Order,
  orderItems, InsertOrderItem, OrderItem,
  payments, InsertPayment, Payment,
  checkIns, InsertCheckIn, CheckIn,
  trainingProgress, InsertTrainingProgress, TrainingProgress
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ==================== USUARIOS ====================
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "phone", "avatarUrl", "emergencyContact", "emergencyPhone"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).orderBy(desc(users.createdAt));
}

export async function updateUserRole(userId: number, role: "user" | "admin" | "instructor") {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

// ==================== CONFIGURACIÓN DEL GIMNASIO ====================
export async function getGymSettings(): Promise<GymSettings | undefined> {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(gymSettings).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createGymSettings(settings: InsertGymSettings): Promise<GymSettings> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(gymSettings).values(settings);
  const result = await db.select().from(gymSettings).limit(1);
  return result[0];
}

export async function updateGymSettings(id: number, settings: Partial<InsertGymSettings>): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.update(gymSettings).set(settings).where(eq(gymSettings.id, id));
}

// ==================== PLANES DE MEMBRESÍA ====================
export async function getAllMembershipPlans(activeOnly = false) {
  const db = await getDb();
  if (!db) return [];
  if (activeOnly) {
    return db.select().from(membershipPlans).where(eq(membershipPlans.isActive, true));
  }
  return db.select().from(membershipPlans);
}

export async function getMembershipPlanById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(membershipPlans).where(eq(membershipPlans.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createMembershipPlan(plan: InsertMembershipPlan) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(membershipPlans).values(plan);
  return { id: result[0].insertId };
}

export async function updateMembershipPlan(id: number, plan: Partial<InsertMembershipPlan>) {
  const db = await getDb();
  if (!db) return;
  await db.update(membershipPlans).set(plan).where(eq(membershipPlans.id, id));
}

export async function deleteMembershipPlan(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(membershipPlans).set({ isActive: false }).where(eq(membershipPlans.id, id));
}

// ==================== MEMBRESÍAS DE USUARIOS ====================
export async function getUserMembership(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(memberships)
    .where(eq(memberships.userId, userId))
    .orderBy(desc(memberships.createdAt))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserMembershipWithPlan(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select({
    membership: memberships,
    plan: membershipPlans
  }).from(memberships)
    .leftJoin(membershipPlans, eq(memberships.planId, membershipPlans.id))
    .where(eq(memberships.userId, userId))
    .orderBy(desc(memberships.createdAt))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllMemberships() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    membership: memberships,
    user: users,
    plan: membershipPlans
  }).from(memberships)
    .leftJoin(users, eq(memberships.userId, users.id))
    .leftJoin(membershipPlans, eq(memberships.planId, membershipPlans.id))
    .orderBy(desc(memberships.createdAt));
}

export async function createMembership(membership: InsertMembership) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(memberships).values(membership);
  return { id: result[0].insertId };
}

export async function updateMembership(id: number, data: Partial<InsertMembership>) {
  const db = await getDb();
  if (!db) return;
  await db.update(memberships).set(data).where(eq(memberships.id, id));
}

export async function getActiveMembershipsCount() {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select({ count: count() }).from(memberships)
    .where(eq(memberships.status, "active"));
  return result[0]?.count || 0;
}

// ==================== INSTRUCTORES ====================
export async function getAllInstructors() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    instructor: instructors,
    user: users
  }).from(instructors)
    .leftJoin(users, eq(instructors.userId, users.id))
    .where(eq(instructors.isActive, true));
}

export async function getInstructorById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select({
    instructor: instructors,
    user: users
  }).from(instructors)
    .leftJoin(users, eq(instructors.userId, users.id))
    .where(eq(instructors.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createInstructor(instructor: InsertInstructor) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(instructors).values(instructor);
  return { id: result[0].insertId };
}

export async function updateInstructor(id: number, data: Partial<InsertInstructor>) {
  const db = await getDb();
  if (!db) return;
  await db.update(instructors).set(data).where(eq(instructors.id, id));
}

// ==================== CLASES ====================
export async function getAllClasses(activeOnly = false) {
  const db = await getDb();
  if (!db) return [];
  if (activeOnly) {
    return db.select().from(classes).where(eq(classes.isActive, true));
  }
  return db.select().from(classes);
}

export async function getClassById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(classes).where(eq(classes.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createClass(classData: InsertClass) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(classes).values(classData);
  return { id: result[0].insertId };
}

export async function updateClass(id: number, data: Partial<InsertClass>) {
  const db = await getDb();
  if (!db) return;
  await db.update(classes).set(data).where(eq(classes.id, id));
}

// ==================== HORARIOS DE CLASES ====================
export async function getClassSchedules(classId?: number) {
  const db = await getDb();
  if (!db) return [];
  if (classId) {
    return db.select({
      schedule: classSchedules,
      class: classes,
      instructor: instructors
    }).from(classSchedules)
      .leftJoin(classes, eq(classSchedules.classId, classes.id))
      .leftJoin(instructors, eq(classSchedules.instructorId, instructors.id))
      .where(and(eq(classSchedules.classId, classId), eq(classSchedules.isActive, true)));
  }
  return db.select({
    schedule: classSchedules,
    class: classes,
    instructor: instructors
  }).from(classSchedules)
    .leftJoin(classes, eq(classSchedules.classId, classes.id))
    .leftJoin(instructors, eq(classSchedules.instructorId, instructors.id))
    .where(eq(classSchedules.isActive, true));
}

export async function getSchedulesByDay(dayOfWeek: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    schedule: classSchedules,
    class: classes,
    instructor: instructors
  }).from(classSchedules)
    .leftJoin(classes, eq(classSchedules.classId, classes.id))
    .leftJoin(instructors, eq(classSchedules.instructorId, instructors.id))
    .where(and(eq(classSchedules.dayOfWeek, dayOfWeek), eq(classSchedules.isActive, true)))
    .orderBy(classSchedules.startTime);
}

export async function createClassSchedule(schedule: InsertClassSchedule) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(classSchedules).values(schedule);
  return { id: result[0].insertId };
}

export async function updateClassSchedule(id: number, data: Partial<InsertClassSchedule>) {
  const db = await getDb();
  if (!db) return;
  await db.update(classSchedules).set(data).where(eq(classSchedules.id, id));
}

// ==================== RESERVAS DE CLASES ====================
export async function getUserBookings(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    booking: classBookings,
    schedule: classSchedules,
    class: classes
  }).from(classBookings)
    .leftJoin(classSchedules, eq(classBookings.scheduleId, classSchedules.id))
    .leftJoin(classes, eq(classSchedules.classId, classes.id))
    .where(eq(classBookings.userId, userId))
    .orderBy(desc(classBookings.bookingDate));
}

export async function getBookingsForSchedule(scheduleId: number, date: Date) {
  const db = await getDb();
  if (!db) return [];
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  
  return db.select({
    booking: classBookings,
    user: users
  }).from(classBookings)
    .leftJoin(users, eq(classBookings.userId, users.id))
    .where(and(
      eq(classBookings.scheduleId, scheduleId),
      gte(classBookings.bookingDate, startOfDay),
      lte(classBookings.bookingDate, endOfDay),
      eq(classBookings.status, "confirmed")
    ));
}

export async function createBooking(booking: InsertClassBooking) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(classBookings).values(booking);
  return { id: result[0].insertId };
}

export async function updateBooking(id: number, data: Partial<InsertClassBooking>) {
  const db = await getDb();
  if (!db) return;
  await db.update(classBookings).set(data).where(eq(classBookings.id, id));
}

// ==================== PRODUCTOS ====================
export async function getAllProducts(activeOnly = false) {
  const db = await getDb();
  if (!db) return [];
  if (activeOnly) {
    return db.select({
      product: products,
      category: productCategories
    }).from(products)
      .leftJoin(productCategories, eq(products.categoryId, productCategories.id))
      .where(eq(products.isActive, true));
  }
  return db.select({
    product: products,
    category: productCategories
  }).from(products)
    .leftJoin(productCategories, eq(products.categoryId, productCategories.id));
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select({
    product: products,
    category: productCategories
  }).from(products)
    .leftJoin(productCategories, eq(products.categoryId, productCategories.id))
    .where(eq(products.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createProduct(product: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(products).values(product);
  return { id: result[0].insertId };
}

export async function updateProduct(id: number, data: Partial<InsertProduct>) {
  const db = await getDb();
  if (!db) return;
  await db.update(products).set(data).where(eq(products.id, id));
}

export async function updateProductStock(id: number, quantity: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(products).set({ stock: sql`stock + ${quantity}` }).where(eq(products.id, id));
}

// ==================== CATEGORÍAS DE PRODUCTOS ====================
export async function getAllProductCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(productCategories).where(eq(productCategories.isActive, true));
}

export async function createProductCategory(category: InsertProductCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(productCategories).values(category);
  return { id: result[0].insertId };
}

// ==================== CARRITO ====================
export async function getUserCart(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    cartItem: cartItems,
    product: products
  }).from(cartItems)
    .leftJoin(products, eq(cartItems.productId, products.id))
    .where(eq(cartItems.userId, userId));
}

export async function addToCart(item: InsertCartItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  // Check if item already exists
  const existing = await db.select().from(cartItems)
    .where(and(eq(cartItems.userId, item.userId), eq(cartItems.productId, item.productId)))
    .limit(1);
  
  if (existing.length > 0) {
    await db.update(cartItems)
      .set({ quantity: sql`quantity + ${item.quantity || 1}` })
      .where(eq(cartItems.id, existing[0].id));
    return { id: existing[0].id };
  }
  
  const result = await db.insert(cartItems).values(item);
  return { id: result[0].insertId };
}

export async function updateCartItem(id: number, quantity: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(cartItems).set({ quantity }).where(eq(cartItems.id, id));
}

export async function removeFromCart(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(cartItems).where(eq(cartItems.id, id));
}

export async function clearUserCart(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(cartItems).where(eq(cartItems.userId, userId));
}

// ==================== PEDIDOS ====================
export async function getUserOrders(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders)
    .where(eq(orders.userId, userId))
    .orderBy(desc(orders.createdAt));
}

export async function getAllOrders() {
  const db = await getDb();
  if (!db) return [];
  return db.select({
    order: orders,
    user: users
  }).from(orders)
    .leftJoin(users, eq(orders.userId, users.id))
    .orderBy(desc(orders.createdAt));
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select({
    order: orders,
    user: users
  }).from(orders)
    .leftJoin(users, eq(orders.userId, users.id))
    .where(eq(orders.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

export async function createOrder(order: InsertOrder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(orders).values(order);
  return { id: result[0].insertId };
}

export async function createOrderItem(item: InsertOrderItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(orderItems).values(item);
}

export async function updateOrder(id: number, data: Partial<InsertOrder>) {
  const db = await getDb();
  if (!db) return;
  await db.update(orders).set(data).where(eq(orders.id, id));
}

// ==================== PAGOS ====================
export async function getUserPayments(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(payments)
    .where(eq(payments.userId, userId))
    .orderBy(desc(payments.createdAt));
}

export async function createPayment(payment: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(payments).values(payment);
  return { id: result[0].insertId };
}

export async function updatePayment(id: number, data: Partial<InsertPayment>) {
  const db = await getDb();
  if (!db) return;
  await db.update(payments).set(data).where(eq(payments.id, id));
}

// ==================== CHECK-INS ====================
export async function getUserCheckIns(userId: number, limit = 30) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(checkIns)
    .where(eq(checkIns.userId, userId))
    .orderBy(desc(checkIns.checkInTime))
    .limit(limit);
}

export async function getTodayCheckIns() {
  const db = await getDb();
  if (!db) return [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  return db.select({
    checkIn: checkIns,
    user: users
  }).from(checkIns)
    .leftJoin(users, eq(checkIns.userId, users.id))
    .where(gte(checkIns.checkInTime, today))
    .orderBy(desc(checkIns.checkInTime));
}

export async function createCheckIn(checkIn: InsertCheckIn) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(checkIns).values(checkIn);
  return { id: result[0].insertId };
}

export async function updateCheckIn(id: number, data: Partial<InsertCheckIn>) {
  const db = await getDb();
  if (!db) return;
  await db.update(checkIns).set(data).where(eq(checkIns.id, id));
}

// ==================== PROGRESO DE ENTRENAMIENTO ====================
export async function getUserProgress(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(trainingProgress)
    .where(eq(trainingProgress.userId, userId))
    .orderBy(desc(trainingProgress.date));
}

export async function createProgress(progress: InsertTrainingProgress) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(trainingProgress).values(progress);
  return { id: result[0].insertId };
}

// ==================== ESTADÍSTICAS ====================
export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return { activeMembers: 0, totalRevenue: "0", todayCheckIns: 0, totalProducts: 0 };
  
  const activeMembers = await db.select({ count: count() }).from(memberships)
    .where(eq(memberships.status, "active"));
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayCheckIns = await db.select({ count: count() }).from(checkIns)
    .where(gte(checkIns.checkInTime, today));
  
  const totalProducts = await db.select({ count: count() }).from(products)
    .where(eq(products.isActive, true));
  
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthlyRevenue = await db.select({ total: sum(payments.amount) }).from(payments)
    .where(and(
      eq(payments.status, "completed"),
      gte(payments.createdAt, monthStart)
    ));
  
  return {
    activeMembers: activeMembers[0]?.count || 0,
    totalRevenue: monthlyRevenue[0]?.total || "0",
    todayCheckIns: todayCheckIns[0]?.count || 0,
    totalProducts: totalProducts[0]?.count || 0
  };
}
