import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const organizations = pgTable("organizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  email: text("email").notNull(),
  password: text("password").notNull(),
  totalEnergyKwh: decimal("total_energy_kwh", { precision: 10, scale: 2 }).notNull().default("0"),
  totalWaterLiters: decimal("total_water_liters", { precision: 10, scale: 2 }).notNull().default("0"),
  energySavedKwh: decimal("energy_saved_kwh", { precision: 10, scale: 2 }).notNull().default("0"),
  waterSavedLiters: decimal("water_saved_liters", { precision: 10, scale: 2 }).notNull().default("0"),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id),
});

export const goals = pgTable("goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id),
  description: text("description").notNull(),
  targetValue: decimal("target_value", { precision: 10, scale: 2 }).notNull(),
  currentValue: decimal("current_value", { precision: 10, scale: 2 }).notNull().default("0"),
  metricType: text("metric_type").notNull(),
  status: text("status").notNull().default("active"),
});

export const environmentalData = pgTable("environmental_data", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  energyKwh: decimal("energy_kwh", { precision: 10, scale: 2 }).notNull(),
  waterLiters: decimal("water_liters", { precision: 10, scale: 2 }).notNull(),
  section: text("section").notNull(),
});

export const forecasts = pgTable("forecasts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id),
  forecastType: text("forecast_type").notNull(),
  timeframe: text("timeframe").notNull(),
  predictedValue: decimal("predicted_value", { precision: 10, scale: 2 }).notNull(),
  details: text("details").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const organizationCreationAttempts = pgTable("organization_creation_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ipAddress: text("ip_address").notNull().unique(),
  lastAttemptAt: timestamp("last_attempt_at").notNull().defaultNow(),
  blockedUntil: timestamp("blocked_until"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertOrganizationSchema = createInsertSchema(organizations, {
  email: z.string().email("Please provide a valid email address"),
}).omit({
  id: true,
  totalEnergyKwh: true,
  totalWaterLiters: true,
  energySavedKwh: true,
  waterSavedLiters: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
});

export const insertGoalSchema = createInsertSchema(goals).omit({
  id: true,
  currentValue: true,
  status: true,
});

export const insertEnvironmentalDataSchema = createInsertSchema(environmentalData).omit({
  id: true,
  timestamp: true,
});

export const insertForecastSchema = createInsertSchema(forecasts).omit({
  id: true,
  createdAt: true,
});

export const insertOrganizationCreationAttemptSchema = createInsertSchema(organizationCreationAttempts).omit({
  id: true,
  createdAt: true,
});

export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;
export type Organization = typeof organizations.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertGoal = z.infer<typeof insertGoalSchema>;
export type Goal = typeof goals.$inferSelect;

export type InsertEnvironmentalData = z.infer<typeof insertEnvironmentalDataSchema>;
export type EnvironmentalData = typeof environmentalData.$inferSelect;

export type InsertForecast = z.infer<typeof insertForecastSchema>;
export type Forecast = typeof forecasts.$inferSelect;

export type InsertOrganizationCreationAttempt = z.infer<typeof insertOrganizationCreationAttemptSchema>;
export type OrganizationCreationAttempt = typeof organizationCreationAttempts.$inferSelect;
