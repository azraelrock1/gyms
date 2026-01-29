import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@gym.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@gym.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("GymCMS Pro - Router Tests", () => {
  describe("auth.me", () => {
    it("returns null for unauthenticated users", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.auth.me();
      expect(result).toBeNull();
    });

    it("returns user data for authenticated users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.auth.me();
      expect(result).not.toBeNull();
      expect(result?.email).toBe("user@gym.com");
      expect(result?.role).toBe("user");
    });

    it("returns admin data for admin users", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.auth.me();
      expect(result).not.toBeNull();
      expect(result?.role).toBe("admin");
    });
  });

  describe("gym.getSettings", () => {
    it("is accessible publicly", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      
      // Should not throw - public endpoint
      const result = await caller.gym.getSettings();
      // Result may be null/undefined if no settings exist yet
      expect(result === null || result === undefined || typeof result === 'object').toBe(true);
    });
  });

  describe("plans.getAll", () => {
    it("is accessible publicly", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.plans.getAll({});
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("classes.getAll", () => {
    it("is accessible publicly", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.classes.getAll({});
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("products.getAll", () => {
    it("is accessible publicly", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.products.getAll({});
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("categories.getAll", () => {
    it("is accessible publicly", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.categories.getAll();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("instructors.getAll", () => {
    it("is accessible publicly", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.instructors.getAll();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("admin procedures", () => {
    it("users.getAll requires admin role", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);
      
      await expect(caller.users.getAll()).rejects.toThrow("Acceso denegado");
    });

    it("users.getAll works for admin", async () => {
      const ctx = createAdminContext();
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.users.getAll();
      expect(Array.isArray(result)).toBe(true);
    });

    it("dashboard.getStats requires admin role", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);
      
      await expect(caller.dashboard.getStats()).rejects.toThrow("Acceso denegado");
    });
  });

  describe("protected procedures", () => {
    it("cart.get requires authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      
      await expect(caller.cart.get()).rejects.toThrow();
    });

    it("cart.get works for authenticated users", async () => {
      const ctx = createUserContext();
      const caller = appRouter.createCaller(ctx);
      
      const result = await caller.cart.get();
      expect(Array.isArray(result)).toBe(true);
    });

    it("checkIns.create requires authentication", async () => {
      const ctx = createPublicContext();
      const caller = appRouter.createCaller(ctx);
      
      await expect(caller.checkIns.create()).rejects.toThrow();
    });
  });
});
