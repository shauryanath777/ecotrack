import { createClient } from "@supabase/supabase-js";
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
import type { IStorage } from "./storage";

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables");
}

const supabase = createClient(supabaseUrl, supabaseKey);

export class SupabaseStorage implements IStorage {
  async getOrganization(id: string): Promise<Organization | undefined> {
    const { data, error } = await supabase
      .from("organizations")
      .select("*")
      .eq("organization_id", id)
      .single();

    if (error || !data) return undefined;

    return this.mapOrganization(data);
  }

  async getOrganizationByName(name: string): Promise<Organization | undefined> {
    const { data, error } = await supabase
      .from("organizations")
      .select("*")
      .ilike("organization_name", name)
      .single();

    if (error || !data) return undefined;

    return this.mapOrganization(data);
  }

  async getAllOrganizations(): Promise<Organization[]> {
    const { data, error } = await supabase
      .from("organizations")
      .select("*");

    if (error || !data) return [];

    return data.map((org) => this.mapOrganization(org));
  }

  async getOrganizationWithStats(id: string): Promise<any> {
    const org = await this.getOrganization(id);
    if (!org) return undefined;

    const usageRecords = await this.getUsageRecords(id);
    
    let totalElectricity = 0;
    let totalWater = 0;
    
    usageRecords.forEach((record) => {
      if (record.electricityPastMonth) totalElectricity += record.electricityPastMonth;
      if (record.electricityPastWeek) totalElectricity += record.electricityPastWeek;
      if (record.waterPastMonth) totalWater += record.waterPastMonth;
      if (record.waterPastWeek) totalWater += record.waterPastWeek;
    });

    return {
      ...org,
      totalEnergyKwh: totalElectricity.toString(),
      totalWaterLiters: totalWater.toString(),
    };
  }

  async createOrganization(org: InsertOrganization): Promise<Organization> {
    const { data, error } = await supabase
      .from("organizations")
      .insert({
        organization_name: org.name,
        organization_email: org.email,
        organization_password: org.password,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create organization: ${error.message}`);
    }

    return this.mapOrganization(data);
  }

  async updateOrganization(
    id: string,
    updates: Partial<Organization> & {
      studentCount?: number;
      staffCount?: number;
      classrooms?: number;
    },
  ): Promise<Organization | undefined> {
    const updateData: any = {};

    if (updates.name) updateData.organization_name = updates.name;
    if (updates.email) updateData.organization_email = updates.email;
    if (updates.password) updateData.organization_password = updates.password;
    if ((updates as any).studentCount !== undefined)
      updateData.student_count = (updates as any).studentCount;
    if ((updates as any).staffCount !== undefined)
      updateData.staff_count = (updates as any).staffCount;
    if ((updates as any).classrooms !== undefined)
      updateData.classrooms = (updates as any).classrooms;

    const { data, error } = await supabase
      .from("organizations")
      .update(updateData)
      .eq("organization_id", id)
      .select()
      .single();

    if (error || !data) return undefined;

    return this.mapOrganization(data);
  }

  async getOrganizationDetails(id: string): Promise<any> {
    const { data, error } = await supabase
      .from("organizations")
      .select("*")
      .eq("organization_id", id)
      .single();

    if (error || !data) return undefined;

    return {
      organization_id: data.organization_id,
      organization_name: data.organization_name,
      student_count: data.student_count,
      staff_count: data.staff_count,
      classrooms: data.classrooms,
    };
  }

  async createUsageRecord(record: {
    organizationId: string;
    electricityPastMonth?: number;
    waterPastMonth?: number;
    electricityPastWeek?: number;
    waterPastWeek?: number;
  }): Promise<any> {
    const insertData: any = {
      organization_id: record.organizationId,
    };

    if (record.electricityPastMonth !== undefined) {
      insertData.electricity_past_month = record.electricityPastMonth;
    }
    if (record.waterPastMonth !== undefined) {
      insertData.water_past_month = record.waterPastMonth;
    }
    if (record.electricityPastWeek !== undefined) {
      insertData.electricity_past_week = record.electricityPastWeek;
    }
    if (record.waterPastWeek !== undefined) {
      insertData.water_past_week = record.waterPastWeek;
    }

    const { data, error } = await supabase
      .from("usage_records")
      .insert(insertData)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create usage record: ${error.message}`);
    }

    return data;
  }

  async getUsageRecords(organizationId: string): Promise<any[]> {
    const { data, error } = await supabase
      .from("usage_records")
      .select("*")
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false });

    if (error || !data) return [];

    return data.map((record) => ({
      id: record.record_id,
      organizationId: record.organization_id,
      electricityPastMonth: record.electricity_past_month,
      waterPastMonth: record.water_past_month,
      electricityPastWeek: record.electricity_past_week,
      waterPastWeek: record.water_past_week,
      createdAt: record.created_at,
    }));
  }

  async updateUsageRecord(
    recordId: string,
    updates: {
      electricityPastMonth?: number;
      waterPastMonth?: number;
      electricityPastWeek?: number;
      waterPastWeek?: number;
    }
  ): Promise<any> {
    const updateData: any = {};

    if (updates.electricityPastMonth !== undefined) {
      updateData.electricity_past_month = updates.electricityPastMonth;
    }
    if (updates.waterPastMonth !== undefined) {
      updateData.water_past_month = updates.waterPastMonth;
    }
    if (updates.electricityPastWeek !== undefined) {
      updateData.electricity_past_week = updates.electricityPastWeek;
    }
    if (updates.waterPastWeek !== undefined) {
      updateData.water_past_week = updates.waterPastWeek;
    }

    const { data, error } = await supabase
      .from("usage_records")
      .update(updateData)
      .eq("record_id", recordId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update usage record: ${error.message}`);
    }

    return data;
  }

  async getUser(id: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("user_id", id)
      .single();

    if (error || !data) return undefined;

    return this.mapUser(data);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("username", username)
      .single();

    if (error || !data) return undefined;

    return this.mapUser(data);
  }

  async createUser(user: InsertUser): Promise<User> {
    const { data, error } = await supabase
      .from("users")
      .insert({
        username: user.username,
        password: user.password,
        organization_id: user.organizationId,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create user: ${error.message}`);
    }

    return this.mapUser(data);
  }

  async getGoal(id: string): Promise<Goal | undefined> {
    return undefined;
  }

  async getGoalsByOrganization(organizationId: string): Promise<Goal[]> {
    return [];
  }

  async createGoal(goal: InsertGoal): Promise<Goal> {
    throw new Error("Goals not yet implemented in Supabase");
  }

  async updateGoal(
    id: string,
    updates: Partial<Goal>,
  ): Promise<Goal | undefined> {
    return undefined;
  }

  async deleteGoal(id: string): Promise<boolean> {
    return false;
  }

  async getEnvironmentalDataByOrganization(
    organizationId: string,
  ): Promise<EnvironmentalData[]> {
    const { data, error } = await supabase
      .from("environmental_scores")
      .select("*")
      .eq("organization_id", organizationId)
      .order("calculated_at", { ascending: false });

    if (error || !data) return [];

    return data.map((item) => this.mapEnvironmentalData(item));
  }

  async createEnvironmentalData(
    envData: InsertEnvironmentalData,
  ): Promise<EnvironmentalData> {
    const { data, error } = await supabase
      .from("environmental_scores")
      .insert({
        organization_id: envData.organizationId,
        score: parseFloat(envData.energyKwh),
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create environmental data: ${error.message}`);
    }

    return this.mapEnvironmentalData(data);
  }

  async getForecastsByOrganization(
    organizationId: string,
  ): Promise<Forecast[]> {
    const { data, error } = await supabase
      .from("forecasts")
      .select("*")
      .eq("organization_id", organizationId)
      .order("created_at", { ascending: false });

    if (error || !data) return [];

    return data.map((forecast) => this.mapForecast(forecast));
  }

  async createForecast(forecast: InsertForecast): Promise<Forecast> {
    const { data, error } = await supabase
      .from("forecasts")
      .insert({
        organization_id: forecast.organizationId,
        target_date: forecast.timeframe,
        predicted_water_electricity_usage: forecast.details,
        predicted_water_liters: parseFloat(forecast.predictedValue),
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create forecast: ${error.message}`);
    }

    return this.mapForecast(data);
  }

  private mapOrganization(data: any): Organization {
    return {
      id: data.organization_id,
      name: data.organization_name,
      email: data.organization_email || "",
      password: data.organization_password || "",
      totalEnergyKwh: "0",
      totalWaterLiters: "0",
      energySavedKwh: "0",
      waterSavedLiters: "0",
    };
  }

  private mapUser(data: any): User {
    return {
      id: data.user_id,
      username: data.username,
      password: data.password,
      organizationId: data.organization_id,
    };
  }

  private mapEnvironmentalData(data: any): EnvironmentalData {
    return {
      id: data.score_id,
      organizationId: data.organization_id,
      timestamp: new Date(data.calculated_at),
      energyKwh: data.score?.toString() || "0",
      waterLiters: "0",
      section: "general",
    };
  }

  private mapForecast(data: any): Forecast {
    return {
      id: data.forecast_id,
      organizationId: data.organization_id,
      forecastType: "water",
      timeframe: data.target_date,
      predictedValue: data.predicted_water_liters?.toString() || "0",
      details: data.predicted_water_electricity_usage || "",
      createdAt: new Date(data.created_at),
    };
  }

  async getOrganizationByEmail(email: string): Promise<Organization | undefined> {
    const { data, error } = await supabase
      .from("organizations")
      .select("*")
      .ilike("organization_email", email)
      .single();

    if (error || !data) return undefined;

    return this.mapOrganization(data);
  }

  async getOrganizationCreationAttempt(ipAddress: string): Promise<OrganizationCreationAttempt | undefined> {
    const { data, error } = await supabase
      .from("organization_creation_attempts")
      .select("*")
      .eq("ip_address", ipAddress)
      .single();

    if (error || !data) return undefined;

    return {
      id: data.id,
      ipAddress: data.ip_address,
      lastAttemptAt: new Date(data.last_attempt_at),
      blockedUntil: data.blocked_until ? new Date(data.blocked_until) : null,
      createdAt: new Date(data.created_at),
    };
  }

  async createOrUpdateOrganizationCreationAttempt(attempt: InsertOrganizationCreationAttempt): Promise<OrganizationCreationAttempt> {
    const existing = await this.getOrganizationCreationAttempt(attempt.ipAddress);
    
    if (existing) {
      const { data, error } = await supabase
        .from("organization_creation_attempts")
        .update({
          last_attempt_at: new Date().toISOString(),
          blocked_until: attempt.blockedUntil?.toISOString(),
        })
        .eq("ip_address", attempt.ipAddress)
        .select()
        .single();

      if (error) {
        throw new Error(`Failed to update creation attempt: ${error.message}`);
      }

      return {
        id: data.id,
        ipAddress: data.ip_address,
        lastAttemptAt: new Date(data.last_attempt_at),
        blockedUntil: data.blocked_until ? new Date(data.blocked_until) : null,
        createdAt: new Date(data.created_at),
      };
    }

    const { data, error } = await supabase
      .from("organization_creation_attempts")
      .insert({
        ip_address: attempt.ipAddress,
        last_attempt_at: new Date().toISOString(),
        blocked_until: attempt.blockedUntil?.toISOString(),
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create creation attempt: ${error.message}`);
    }

    return {
      id: data.id,
      ipAddress: data.ip_address,
      lastAttemptAt: new Date(data.last_attempt_at),
      blockedUntil: data.blocked_until ? new Date(data.blocked_until) : null,
      createdAt: new Date(data.created_at),
    };
  }
}

export const storage = new SupabaseStorage();
