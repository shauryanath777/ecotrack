import {
  type Organization,
  type InsertOrganization,
  type User,
  type InsertUser,
  type Goal,
  type InsertGoal,
  type EnvironmentalData,
  type InsertEnvironmentalData,
  type Forecast,
  type InsertForecast,
  type OrganizationCreationAttempt,
  type InsertOrganizationCreationAttempt,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getOrganization(id: string): Promise<Organization | undefined>;
  getOrganizationByName(name: string): Promise<Organization | undefined>;
  getAllOrganizations(): Promise<Organization[]>;
  createOrganization(org: InsertOrganization): Promise<Organization>;
  updateOrganization(id: string, updates: Partial<Organization>): Promise<Organization | undefined>;

  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getGoal(id: string): Promise<Goal | undefined>;
  getGoalsByOrganization(organizationId: string): Promise<Goal[]>;
  createGoal(goal: InsertGoal): Promise<Goal>;
  updateGoal(id: string, updates: Partial<Goal>): Promise<Goal | undefined>;
  deleteGoal(id: string): Promise<boolean>;

  getEnvironmentalDataByOrganization(organizationId: string): Promise<EnvironmentalData[]>;
  createEnvironmentalData(data: InsertEnvironmentalData): Promise<EnvironmentalData>;

  getForecastsByOrganization(organizationId: string): Promise<Forecast[]>;
  createForecast(forecast: InsertForecast): Promise<Forecast>;

  getOrganizationByEmail(email: string): Promise<Organization | undefined>;
  getOrganizationCreationAttempt(ipAddress: string): Promise<OrganizationCreationAttempt | undefined>;
  createOrUpdateOrganizationCreationAttempt(attempt: InsertOrganizationCreationAttempt): Promise<OrganizationCreationAttempt>;
}

export class MemStorage implements IStorage {
  private organizations: Map<string, Organization>;
  private users: Map<string, User>;
  private goals: Map<string, Goal>;
  private environmentalData: Map<string, EnvironmentalData>;
  private forecasts: Map<string, Forecast>;
  private organizationCreationAttempts: Map<string, OrganizationCreationAttempt>;

  constructor() {
    this.organizations = new Map();
    this.users = new Map();
    this.goals = new Map();
    this.environmentalData = new Map();
    this.forecasts = new Map();
    this.organizationCreationAttempts = new Map();
    
    this.seedData();
  }

  private seedData() {
    const org1: Organization = {
      id: randomUUID(),
      name: "Homestead Senior",
      email: "contact@homesteadsenior.org",
      password: "hashed_password",
      totalEnergyKwh: "5000.00",
      totalWaterLiters: "25000.00",
      energySavedKwh: "1200.00",
      waterSavedLiters: "3500.00",
    };
    this.organizations.set(org1.id, org1);

    const sampleOrgs = [
      { name: "Greenfield Academy", totalEnergyKwh: "4800.00", totalWaterLiters: "23000.00", energySavedKwh: "1050.00", waterSavedLiters: "3100.00" },
      { name: "Riverside Institute", totalEnergyKwh: "5200.00", totalWaterLiters: "26000.00", energySavedKwh: "1100.00", waterSavedLiters: "3300.00" },
      { name: "Oakwood School", totalEnergyKwh: "4600.00", totalWaterLiters: "22000.00", energySavedKwh: "950.00", waterSavedLiters: "2900.00" },
      { name: "Pine Valley College", totalEnergyKwh: "5100.00", totalWaterLiters: "25500.00", energySavedKwh: "1000.00", waterSavedLiters: "3050.00" },
      { name: "Maple Leaf High", totalEnergyKwh: "4700.00", totalWaterLiters: "23500.00", energySavedKwh: "920.00", waterSavedLiters: "2850.00" },
      { name: "Cedar Grove Academy", totalEnergyKwh: "4900.00", totalWaterLiters: "24000.00", energySavedKwh: "940.00", waterSavedLiters: "2950.00" },
      { name: "Willow Creek School", totalEnergyKwh: "4550.00", totalWaterLiters: "22500.00", energySavedKwh: "880.00", waterSavedLiters: "2750.00" },
      { name: "Birch Tree Institute", totalEnergyKwh: "4650.00", totalWaterLiters: "23200.00", energySavedKwh: "890.00", waterSavedLiters: "2800.00" },
      { name: "Elm Street Academy", totalEnergyKwh: "4500.00", totalWaterLiters: "22800.00", energySavedKwh: "860.00", waterSavedLiters: "2700.00" },
    ];

    sampleOrgs.forEach(org => {
      const newOrg: Organization = {
        id: randomUUID(),
        name: org.name,
        email: `contact@${org.name.toLowerCase().replace(/\s+/g, '')}.org`,
        password: "hashed_password",
        totalEnergyKwh: org.totalEnergyKwh,
        totalWaterLiters: org.totalWaterLiters,
        energySavedKwh: org.energySavedKwh,
        waterSavedLiters: org.waterSavedLiters,
      };
      this.organizations.set(newOrg.id, newOrg);
    });

    for (let i = 1; i <= 6; i++) {
      const data: EnvironmentalData = {
        id: randomUUID(),
        organizationId: org1.id,
        timestamp: new Date(Date.now() - (7 - i) * 24 * 60 * 60 * 1000),
        energyKwh: String(40 + Math.random() * 30),
        waterLiters: String(150 + Math.random() * 100),
        section: ["Kitchen", "Offices", "Labs", "Gym"][i % 4],
      };
      this.environmentalData.set(data.id, data);
    }
  }

  async getOrganization(id: string): Promise<Organization | undefined> {
    return this.organizations.get(id);
  }

  async getOrganizationByName(name: string): Promise<Organization | undefined> {
    return Array.from(this.organizations.values()).find(
      (org) => org.name.toLowerCase() === name.toLowerCase()
    );
  }

  async getAllOrganizations(): Promise<Organization[]> {
    return Array.from(this.organizations.values());
  }

  async createOrganization(insertOrg: InsertOrganization): Promise<Organization> {
    const id = randomUUID();
    const org: Organization = {
      ...insertOrg,
      id,
      totalEnergyKwh: "0",
      totalWaterLiters: "0",
      energySavedKwh: "0",
      waterSavedLiters: "0",
    };
    this.organizations.set(id, org);
    return org;
  }

  async updateOrganization(id: string, updates: Partial<Organization>): Promise<Organization | undefined> {
    const org = this.organizations.get(id);
    if (!org) return undefined;
    
    const updated = { ...org, ...updates };
    this.organizations.set(id, updated);
    return updated;
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getGoal(id: string): Promise<Goal | undefined> {
    return this.goals.get(id);
  }

  async getGoalsByOrganization(organizationId: string): Promise<Goal[]> {
    return Array.from(this.goals.values()).filter(
      (goal) => goal.organizationId === organizationId
    );
  }

  async createGoal(insertGoal: InsertGoal): Promise<Goal> {
    const id = randomUUID();
    const goal: Goal = {
      ...insertGoal,
      id,
      currentValue: "0",
      status: "active",
    };
    this.goals.set(id, goal);
    return goal;
  }

  async updateGoal(id: string, updates: Partial<Goal>): Promise<Goal | undefined> {
    const goal = this.goals.get(id);
    if (!goal) return undefined;
    
    const updated = { ...goal, ...updates };
    this.goals.set(id, updated);
    return updated;
  }

  async deleteGoal(id: string): Promise<boolean> {
    return this.goals.delete(id);
  }

  async getEnvironmentalDataByOrganization(organizationId: string): Promise<EnvironmentalData[]> {
    return Array.from(this.environmentalData.values())
      .filter((data) => data.organizationId === organizationId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }

  async createEnvironmentalData(insertData: InsertEnvironmentalData): Promise<EnvironmentalData> {
    const id = randomUUID();
    const data: EnvironmentalData = {
      ...insertData,
      id,
      timestamp: new Date(),
    };
    this.environmentalData.set(id, data);
    return data;
  }

  async getForecastsByOrganization(organizationId: string): Promise<Forecast[]> {
    return Array.from(this.forecasts.values())
      .filter((forecast) => forecast.organizationId === organizationId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createForecast(insertForecast: InsertForecast): Promise<Forecast> {
    const id = randomUUID();
    const forecast: Forecast = {
      ...insertForecast,
      id,
      createdAt: new Date(),
    };
    this.forecasts.set(id, forecast);
    return forecast;
  }

  async getOrganizationByEmail(email: string): Promise<Organization | undefined> {
    return Array.from(this.organizations.values()).find(
      (org) => org.email.toLowerCase() === email.toLowerCase()
    );
  }

  async getOrganizationCreationAttempt(ipAddress: string): Promise<OrganizationCreationAttempt | undefined> {
    return this.organizationCreationAttempts.get(ipAddress);
  }

  async createOrUpdateOrganizationCreationAttempt(insertAttempt: InsertOrganizationCreationAttempt): Promise<OrganizationCreationAttempt> {
    const existing = this.organizationCreationAttempts.get(insertAttempt.ipAddress);
    
    if (existing) {
      const updated: OrganizationCreationAttempt = {
        ...existing,
        lastAttemptAt: new Date(),
        blockedUntil: insertAttempt.blockedUntil || existing.blockedUntil,
      };
      this.organizationCreationAttempts.set(insertAttempt.ipAddress, updated);
      return updated;
    }
    
    const id = randomUUID();
    const attempt: OrganizationCreationAttempt = {
      ...insertAttempt,
      id,
      lastAttemptAt: new Date(),
      createdAt: new Date(),
      blockedUntil: insertAttempt.blockedUntil || null,
    };
    this.organizationCreationAttempts.set(insertAttempt.ipAddress, attempt);
    return attempt;
  }
}

export const storage = new MemStorage();
