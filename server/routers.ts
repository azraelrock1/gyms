import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import * as db from "./db";

// Admin procedure - only allows admin users
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Acceso denegado. Se requieren permisos de administrador.' });
  }
  return next({ ctx });
});

// Instructor procedure - allows admin and instructor users
const instructorProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin' && ctx.user.role !== 'instructor') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Acceso denegado. Se requieren permisos de instructor.' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ==================== CONFIGURACIÓN DEL GIMNASIO ====================
  gym: router({
    getSettings: publicProcedure.query(async () => {
      return db.getGymSettings();
    }),
    
    createSettings: adminProcedure
      .input(z.object({
        gymName: z.string().min(1),
        logoUrl: z.string().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        currency: z.string().default("USD"),
        timezone: z.string().default("America/Mexico_City"),
        openingTime: z.string().default("06:00"),
        closingTime: z.string().default("22:00"),
      }))
      .mutation(async ({ input }) => {
        return db.createGymSettings({ ...input, isSetupComplete: true });
      }),
    
    updateSettings: adminProcedure
      .input(z.object({
        id: z.number(),
        gymName: z.string().optional(),
        logoUrl: z.string().optional(),
        address: z.string().optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        currency: z.string().optional(),
        timezone: z.string().optional(),
        openingTime: z.string().optional(),
        closingTime: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateGymSettings(id, data);
        return { success: true };
      }),
  }),

  // ==================== USUARIOS ====================
  users: router({
    getAll: adminProcedure.query(async () => {
      return db.getAllUsers();
    }),
    
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getUserById(input.id);
      }),
    
    updateRole: adminProcedure
      .input(z.object({
        userId: z.number(),
        role: z.enum(["user", "admin", "instructor"]),
      }))
      .mutation(async ({ input }) => {
        await db.updateUserRole(input.userId, input.role);
        return { success: true };
      }),
  }),

  // ==================== PLANES DE MEMBRESÍA ====================
  plans: router({
    getAll: publicProcedure
      .input(z.object({ activeOnly: z.boolean().optional() }).optional())
      .query(async ({ input }) => {
        return db.getAllMembershipPlans(input?.activeOnly);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getMembershipPlanById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        durationMonths: z.number().min(1),
        price: z.string(),
        features: z.array(z.string()).optional(),
        maxFreezeDays: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createMembershipPlan(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        durationMonths: z.number().optional(),
        price: z.string().optional(),
        features: z.array(z.string()).optional(),
        isActive: z.boolean().optional(),
        maxFreezeDays: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateMembershipPlan(id, data);
        return { success: true };
      }),
    
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteMembershipPlan(input.id);
        return { success: true };
      }),
  }),

  // ==================== MEMBRESÍAS ====================
  memberships: router({
    getMy: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserMembershipWithPlan(ctx.user.id);
    }),
    
    getAll: adminProcedure.query(async () => {
      return db.getAllMemberships();
    }),
    
    getActiveCount: adminProcedure.query(async () => {
      return db.getActiveMembershipsCount();
    }),
    
    create: adminProcedure
      .input(z.object({
        userId: z.number(),
        planId: z.number(),
        startDate: z.date(),
        endDate: z.date(),
        autoRenew: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createMembership(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["active", "paused", "expired", "cancelled"]).optional(),
        endDate: z.date().optional(),
        pausedAt: z.date().optional(),
        pausedUntil: z.date().optional(),
        autoRenew: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateMembership(id, data);
        return { success: true };
      }),
    
    pause: protectedProcedure
      .input(z.object({
        id: z.number(),
        pausedUntil: z.date(),
      }))
      .mutation(async ({ input, ctx }) => {
        const membership = await db.getUserMembership(ctx.user.id);
        if (!membership || membership.id !== input.id) {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'No tienes permiso para pausar esta membresía' });
        }
        await db.updateMembership(input.id, {
          status: "paused",
          pausedAt: new Date(),
          pausedUntil: input.pausedUntil,
        });
        return { success: true };
      }),
  }),

  // ==================== INSTRUCTORES ====================
  instructors: router({
    getAll: publicProcedure.query(async () => {
      return db.getAllInstructors();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getInstructorById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        userId: z.number(),
        specialties: z.array(z.string()).optional(),
        bio: z.string().optional(),
        certifications: z.array(z.string()).optional(),
        hourlyRate: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // Update user role to instructor
        await db.updateUserRole(input.userId, "instructor");
        return db.createInstructor(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        specialties: z.array(z.string()).optional(),
        bio: z.string().optional(),
        certifications: z.array(z.string()).optional(),
        hourlyRate: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateInstructor(id, data);
        return { success: true };
      }),
  }),

  // ==================== CLASES ====================
  classes: router({
    getAll: publicProcedure
      .input(z.object({ activeOnly: z.boolean().optional() }).optional())
      .query(async ({ input }) => {
        return db.getAllClasses(input?.activeOnly);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getClassById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        instructorId: z.number().optional(),
        capacity: z.number().min(1),
        duration: z.number().min(15),
        category: z.string().optional(),
        imageUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createClass(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        instructorId: z.number().optional(),
        capacity: z.number().optional(),
        duration: z.number().optional(),
        category: z.string().optional(),
        imageUrl: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateClass(id, data);
        return { success: true };
      }),
  }),

  // ==================== HORARIOS ====================
  schedules: router({
    getAll: publicProcedure
      .input(z.object({ classId: z.number().optional() }).optional())
      .query(async ({ input }) => {
        return db.getClassSchedules(input?.classId);
      }),
    
    getByDay: publicProcedure
      .input(z.object({ dayOfWeek: z.number().min(0).max(6) }))
      .query(async ({ input }) => {
        return db.getSchedulesByDay(input.dayOfWeek);
      }),
    
    create: adminProcedure
      .input(z.object({
        classId: z.number(),
        instructorId: z.number().optional(),
        dayOfWeek: z.number().min(0).max(6),
        startTime: z.string(),
        endTime: z.string(),
        room: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createClassSchedule(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        instructorId: z.number().optional(),
        dayOfWeek: z.number().optional(),
        startTime: z.string().optional(),
        endTime: z.string().optional(),
        room: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateClassSchedule(id, data);
        return { success: true };
      }),
  }),

  // ==================== RESERVAS ====================
  bookings: router({
    getMy: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserBookings(ctx.user.id);
    }),
    
    getForSchedule: protectedProcedure
      .input(z.object({
        scheduleId: z.number(),
        date: z.date(),
      }))
      .query(async ({ input }) => {
        return db.getBookingsForSchedule(input.scheduleId, input.date);
      }),
    
    create: protectedProcedure
      .input(z.object({
        scheduleId: z.number(),
        bookingDate: z.date(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Check if user has active membership
        const membership = await db.getUserMembership(ctx.user.id);
        if (!membership || membership.status !== "active") {
          throw new TRPCError({ code: 'FORBIDDEN', message: 'Necesitas una membresía activa para reservar clases' });
        }
        
        return db.createBooking({
          userId: ctx.user.id,
          scheduleId: input.scheduleId,
          bookingDate: input.bookingDate,
        });
      }),
    
    cancel: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateBooking(input.id, {
          status: "cancelled",
          cancelledAt: new Date(),
        });
        return { success: true };
      }),
    
    markAttended: instructorProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateBooking(input.id, { status: "attended" });
        return { success: true };
      }),
    
    markNoShow: instructorProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateBooking(input.id, { status: "no_show" });
        return { success: true };
      }),
  }),

  // ==================== PRODUCTOS ====================
  products: router({
    getAll: publicProcedure
      .input(z.object({ activeOnly: z.boolean().optional() }).optional())
      .query(async ({ input }) => {
        return db.getAllProducts(input?.activeOnly);
      }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getProductById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        name: z.string().min(1),
        description: z.string().optional(),
        price: z.string(),
        comparePrice: z.string().optional(),
        sku: z.string().optional(),
        stock: z.number().default(0),
        lowStockThreshold: z.number().optional(),
        imageUrl: z.string().optional(),
        images: z.array(z.string()).optional(),
        isFeatured: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createProduct(input);
      }),
    
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        categoryId: z.number().optional(),
        name: z.string().optional(),
        description: z.string().optional(),
        price: z.string().optional(),
        comparePrice: z.string().optional(),
        sku: z.string().optional(),
        stock: z.number().optional(),
        lowStockThreshold: z.number().optional(),
        imageUrl: z.string().optional(),
        images: z.array(z.string()).optional(),
        isActive: z.boolean().optional(),
        isFeatured: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateProduct(id, data);
        return { success: true };
      }),
    
    updateStock: adminProcedure
      .input(z.object({
        id: z.number(),
        quantity: z.number(),
      }))
      .mutation(async ({ input }) => {
        await db.updateProductStock(input.id, input.quantity);
        return { success: true };
      }),
  }),

  // ==================== CATEGORÍAS ====================
  categories: router({
    getAll: publicProcedure.query(async () => {
      return db.getAllProductCategories();
    }),
    
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        imageUrl: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createProductCategory(input);
      }),
  }),

  // ==================== CARRITO ====================
  cart: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserCart(ctx.user.id);
    }),
    
    add: protectedProcedure
      .input(z.object({
        productId: z.number(),
        quantity: z.number().min(1).default(1),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.addToCart({
          userId: ctx.user.id,
          productId: input.productId,
          quantity: input.quantity,
        });
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        quantity: z.number().min(1),
      }))
      .mutation(async ({ input }) => {
        await db.updateCartItem(input.id, input.quantity);
        return { success: true };
      }),
    
    remove: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.removeFromCart(input.id);
        return { success: true };
      }),
    
    clear: protectedProcedure.mutation(async ({ ctx }) => {
      await db.clearUserCart(ctx.user.id);
      return { success: true };
    }),
  }),

  // ==================== PEDIDOS ====================
  orders: router({
    getMy: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserOrders(ctx.user.id);
    }),
    
    getAll: adminProcedure.query(async () => {
      return db.getAllOrders();
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const order = await db.getOrderById(input.id);
        const items = await db.getOrderItems(input.id);
        return { ...order, items };
      }),
    
    create: protectedProcedure
      .input(z.object({
        notes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Get cart items
        const cartItems = await db.getUserCart(ctx.user.id);
        if (cartItems.length === 0) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'El carrito está vacío' });
        }
        
        // Calculate totals
        let subtotal = 0;
        for (const item of cartItems) {
          if (item.product) {
            subtotal += parseFloat(item.product.price) * item.cartItem.quantity;
          }
        }
        
        const orderNumber = `ORD-${nanoid(8).toUpperCase()}`;
        const total = subtotal; // Add tax calculation if needed
        
        // Create order
        const { id: orderId } = await db.createOrder({
          userId: ctx.user.id,
          orderNumber,
          subtotal: subtotal.toFixed(2),
          total: total.toFixed(2),
          notes: input.notes,
        });
        
        // Create order items and update stock
        for (const item of cartItems) {
          if (item.product) {
            await db.createOrderItem({
              orderId,
              productId: item.product.id,
              productName: item.product.name,
              quantity: item.cartItem.quantity,
              unitPrice: item.product.price,
              total: (parseFloat(item.product.price) * item.cartItem.quantity).toFixed(2),
            });
            
            // Update stock
            await db.updateProductStock(item.product.id, -item.cartItem.quantity);
          }
        }
        
        // Clear cart
        await db.clearUserCart(ctx.user.id);
        
        return { id: orderId, orderNumber };
      }),
    
    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["pending", "processing", "completed", "cancelled", "refunded"]),
      }))
      .mutation(async ({ input }) => {
        await db.updateOrder(input.id, { status: input.status });
        return { success: true };
      }),
  }),

  // ==================== PAGOS ====================
  payments: router({
    getMy: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserPayments(ctx.user.id);
    }),
    
    create: adminProcedure
      .input(z.object({
        userId: z.number(),
        type: z.enum(["membership", "order", "class"]),
        referenceId: z.number(),
        amount: z.string(),
        method: z.string().optional(),
        status: z.enum(["pending", "completed", "failed", "refunded"]).default("pending"),
        transactionId: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return db.createPayment(input);
      }),
    
    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["pending", "completed", "failed", "refunded"]),
        transactionId: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updatePayment(id, data);
        return { success: true };
      }),
  }),

  // ==================== CHECK-INS ====================
  checkIns: router({
    getMy: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserCheckIns(ctx.user.id);
    }),
    
    getToday: adminProcedure.query(async () => {
      return db.getTodayCheckIns();
    }),
    
    create: protectedProcedure.mutation(async ({ ctx }) => {
      // Check if user has active membership
      const membership = await db.getUserMembership(ctx.user.id);
      if (!membership || membership.status !== "active") {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Necesitas una membresía activa para hacer check-in' });
      }
      
      return db.createCheckIn({
        userId: ctx.user.id,
        membershipId: membership.id,
      });
    }),
    
    checkout: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.updateCheckIn(input.id, { checkOutTime: new Date() });
        return { success: true };
      }),
  }),

  // ==================== PROGRESO ====================
  progress: router({
    getMy: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserProgress(ctx.user.id);
    }),
    
    create: protectedProcedure
      .input(z.object({
        date: z.date(),
        weight: z.string().optional(),
        bodyFat: z.string().optional(),
        muscleMass: z.string().optional(),
        notes: z.string().optional(),
        measurements: z.record(z.string(), z.number()).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return db.createProgress({
          userId: ctx.user.id,
          ...input,
        });
      }),
  }),

  // ==================== DASHBOARD ====================
  dashboard: router({
    getStats: adminProcedure.query(async () => {
      return db.getDashboardStats();
    }),
  }),
});

export type AppRouter = typeof appRouter;
