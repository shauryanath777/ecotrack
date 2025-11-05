import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./supabase-storage";
import {
  insertGoalSchema,
  insertOrganizationSchema,
  insertUserSchema,
} from "@shared/schema";

function getUserFriendlyError(error: any): string {
  const errorMessage = error.message || String(error);
  
  if (errorMessage.includes("public.organizations") || errorMessage.includes("organizations")) {
    return "Unable to process organization request. Please try again.";
  }
  
  if (errorMessage.includes("public.users") || errorMessage.includes("users")) {
    return "Unable to process user account. Please try again.";
  }
  
  if (errorMessage.includes("public.organization_verifications")) {
    return "Verification error. Please request a new code.";
  }
  
  if (errorMessage.includes("public.usage_records")) {
    return "Unable to save usage data. Please try again.";
  }
  
  if (errorMessage.includes("duplicate") || errorMessage.includes("unique constraint")) {
    return "This information already exists in our system.";
  }
  
  if (errorMessage.includes("ECONNREFUSED") || errorMessage.includes("connection")) {
    return "Database connection error. Please try again later.";
  }
  
  if (errorMessage.includes("timeout")) {
    return "Request timed out. Please try again.";
  }
  
  if (errorMessage.includes("network") || errorMessage.includes("ENOTFOUND")) {
    return "Network error. Please check your connection and try again.";
  }
  
  return "An unexpected error occurred. Please try again.";
}

interface FailedAttempt {
  count: number;
  blockedUntil?: number;
}

const failedLoginAttempts = new Map<string, FailedAttempt>();
const MAX_FAILED_ATTEMPTS = 3;
const BLOCK_DURATION_MS = 15 * 60 * 1000;

function getClientIp(req: any): string {
  // Parse X-Forwarded-For header to get the rightmost IP (added by Replit's proxy)
  // Format: "client-supplied-ips, real-client-ip"
  // We take the last IP which is the one Replit's proxy adds (cannot be spoofed)
  const forwardedFor = req.headers['x-forwarded-for'];
  if (forwardedFor && typeof forwardedFor === 'string') {
    const ips = forwardedFor.split(',').map((ip: string) => ip.trim());
    // Return the rightmost IP (the one added by Replit's proxy)
    if (ips.length > 0) {
      return ips[ips.length - 1];
    }
  }
  
  // Fallback to socket address
  return req.socket.remoteAddress || req.connection?.remoteAddress || 'unknown';
}

function isIpBlocked(ip: string): boolean {
  const attempt = failedLoginAttempts.get(ip);
  if (!attempt) return false;
  
  if (attempt.blockedUntil && attempt.blockedUntil > Date.now()) {
    return true;
  }
  
  if (attempt.blockedUntil && attempt.blockedUntil <= Date.now()) {
    failedLoginAttempts.delete(ip);
    return false;
  }
  
  return false;
}

function recordFailedAttempt(ip: string): void {
  const attempt = failedLoginAttempts.get(ip) || { count: 0 };
  attempt.count++;
  
  if (attempt.count >= MAX_FAILED_ATTEMPTS) {
    attempt.blockedUntil = Date.now() + BLOCK_DURATION_MS;
  }
  
  failedLoginAttempts.set(ip, attempt);
}

function resetFailedAttempts(ip: string): void {
  failedLoginAttempts.delete(ip);
}

export async function registerRoutes(app: Express): Promise<Server> {
  // CREATE ORGANIZATION
  app.post("/api/auth/create-organization", async (req, res) => {
    try {
      const {
        organizationName,
        organizationEmail,
        organizationPassword,
        username,
        userPassword,
      } = req.body;
      
      const clientIp = getClientIp(req);

      if (
        !organizationName ||
        !organizationEmail ||
        !organizationPassword ||
        !username ||
        !userPassword
      ) {
        return res.status(400).json({ message: "Please fill in all required fields." });
      }

      // Check IP-based rate limiting
      const creationAttempt = await storage.getOrganizationCreationAttempt(clientIp);
      if (creationAttempt?.blockedUntil && new Date(creationAttempt.blockedUntil) > new Date()) {
        const remainingTime = Math.ceil((new Date(creationAttempt.blockedUntil).getTime() - Date.now()) / 1000 / 60);
        return res.status(429).json({ 
          message: `You can only create one organization per IP address every 10 minutes. Please try again in ${remainingTime} minute${remainingTime !== 1 ? 's' : ''}.`
        });
      }

      const existingOrg = await storage.getOrganizationByName(organizationName);
      if (existingOrg) {
        return res.status(400).json({ message: "An organization with this name already exists. Please choose a different name." });
      }

      // Check for duplicate email
      const existingEmailOrg = await storage.getOrganizationByEmail(organizationEmail);
      if (existingEmailOrg) {
        return res.status(400).json({ message: "This email address is already registered to another organization." });
      }

      const orgResult = insertOrganizationSchema.safeParse({
        name: organizationName,
        email: organizationEmail,
        password: organizationPassword,
      });

      if (!orgResult.success) {
        const errorMessage = orgResult.error.errors[0]?.message || "Please check your organization information and try again.";
        return res.status(400).json({
          message: errorMessage,
        });
      }

      const organization = await storage.createOrganization(orgResult.data);

      const userResult = insertUserSchema.safeParse({
        username,
        password: userPassword,
        organizationId: organization.id,
      });

      if (!userResult.success) {
        return res
          .status(400)
          .json({ message: "Please check your username and password and try again." });
      }

      const user = await storage.createUser(userResult.data);

      // Update or create IP rate limiting record
      await storage.createOrUpdateOrganizationCreationAttempt({
        ipAddress: clientIp,
        lastAttemptAt: new Date(),
        blockedUntil: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      });

      return res.json({
        user: {
          id: user.id,
          username: user.username,
          organizationId: user.organizationId,
        },
        organization: {
          id: organization.id,
          name: organization.name,
        },
      });
    } catch (error: any) {
      console.error('Create organization error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });


  // JOIN ORGANIZATION
  app.post("/api/auth/join-organization", async (req, res) => {
    try {
      const { organizationName, organizationPassword, username, userPassword } =
        req.body;

      if (
        !organizationName ||
        !organizationPassword ||
        !username ||
        !userPassword
      ) {
        return res.status(400).json({ message: "Please fill in all required fields." });
      }

      const organization =
        await storage.getOrganizationByName(organizationName);
      if (!organization) {
        return res.status(401).json({ message: "Organization not found. Please check the organization name." });
      }

      if (organization.password !== organizationPassword) {
        return res
          .status(401)
          .json({ message: "Incorrect organization password. Please try again." });
      }

      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "This username is already taken. Please choose a different one." });
      }

      const userResult = insertUserSchema.safeParse({
        username,
        password: userPassword,
        organizationId: organization.id,
      });

      if (!userResult.success) {
        return res
          .status(400)
          .json({ message: "Please check your username and password and try again." });
      }

      const user = await storage.createUser(userResult.data);

      return res.json({
        user: {
          id: user.id,
          username: user.username,
          organizationId: user.organizationId,
        },
        organization: {
          id: organization.id,
          name: organization.name,
        },
      });
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  // LOGIN
  app.post("/api/auth/login", async (req, res) => {
    try {
      const clientIp = getClientIp(req);
      
      if (isIpBlocked(clientIp)) {
        return res.status(429).json({ 
          message: "Too many failed login attempts. Please try again in 15 minutes." 
        });
      }

      const { organizationName, username, organizationPassword, userPassword } =
        req.body;

      if (
        !organizationName ||
        !username ||
        !organizationPassword ||
        !userPassword
      ) {
        return res.status(400).json({ message: "Please fill in all required fields." });
      }

      const organization =
        await storage.getOrganizationByName(organizationName);
      if (!organization) {
        recordFailedAttempt(clientIp);
        return res.status(401).json({ message: "Incorrect organization name or password." });
      }

      if (organization.password !== organizationPassword) {
        recordFailedAttempt(clientIp);
        return res
          .status(401)
          .json({ message: "Incorrect organization name or password." });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        recordFailedAttempt(clientIp);
        return res.status(401).json({ message: "Incorrect username or password." });
      }

      if (user.password !== userPassword) {
        recordFailedAttempt(clientIp);
        return res.status(401).json({ message: "Incorrect username or password." });
      }

      if (user.organizationId !== organization.id) {
        recordFailedAttempt(clientIp);
        return res
          .status(401)
          .json({ message: "This user does not belong to the selected organization." });
      }

      resetFailedAttempts(clientIp);

      return res.json({
        user: {
          id: user.id,
          username: user.username,
          organizationId: user.organizationId,
        },
        organization: {
          id: organization.id,
          name: organization.name,
        },
      });
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  // GET ALL ORGANIZATIONS
  app.get("/api/organizations", async (req, res) => {
    try {
      const organizations = await storage.getAllOrganizations();
      const orgNames = organizations.map((org) => ({
        id: org.id,
        name: org.name,
      }));
      res.json(orgNames);
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  // GET ORGANIZATION DETAILS
  app.get("/api/organizations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const orgDetails = await (storage as any).getOrganizationDetails(id);
      if (!orgDetails) {
        return res.status(404).json({ message: "Organization not found. Please check your selection." });
      }
      res.json(orgDetails);
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  // UPDATE ORGANIZATION
  app.patch("/api/organizations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const existingOrg = await storage.getOrganization(id);
      if (!existingOrg) {
        return res.status(404).json({ message: "Organization not found. Unable to update." });
      }
      const organization = await storage.updateOrganization(id, req.body);
      res.json(organization);
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  // USAGE RECORDS
  app.post("/api/usage-records", async (req, res) => {
    try {
      const { organizationId, electricityPastMonth, waterPastMonth, electricityPastWeek, waterPastWeek } = req.body;

      if (!organizationId) {
        return res.status(400).json({ message: "Please fill in all required fields." });
      }

      const org = await storage.getOrganization(organizationId);
      if (!org) {
        return res.status(404).json({ message: "Organization not found. Unable to save usage data." });
      }

      const updateData: any = {};

      if (electricityPastMonth !== undefined) {
        const parsed = typeof electricityPastMonth === "number" ? electricityPastMonth : parseFloat(electricityPastMonth);
        if (!isNaN(parsed)) updateData.electricityPastMonth = parsed;
      }
      if (waterPastMonth !== undefined) {
        const parsed = typeof waterPastMonth === "number" ? waterPastMonth : parseFloat(waterPastMonth);
        if (!isNaN(parsed)) updateData.waterPastMonth = parsed;
      }
      if (electricityPastWeek !== undefined) {
        const parsed = typeof electricityPastWeek === "number" ? electricityPastWeek : parseFloat(electricityPastWeek);
        if (!isNaN(parsed)) updateData.electricityPastWeek = parsed;
      }
      if (waterPastWeek !== undefined) {
        const parsed = typeof waterPastWeek === "number" ? waterPastWeek : parseFloat(waterPastWeek);
        if (!isNaN(parsed)) updateData.waterPastWeek = parsed;
      }

      // Check if there's an existing record
      const existingRecords = await (storage as any).getUsageRecords(organizationId);
      let record;

      if (existingRecords.length > 0) {
        // Update the latest record
        const latestRecord = existingRecords[0];
        record = await (storage as any).updateUsageRecord(latestRecord.id, updateData);
      } else {
        // Create a new record
        const recordData = { organizationId, ...updateData };
        record = await (storage as any).createUsageRecord(recordData);
      }

      res.json(record);
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  // GET USAGE RECORDS
  app.get("/api/usage-records/:organizationId", async (req, res) => {
    try {
      const { organizationId } = req.params;
      const records = await (storage as any).getUsageRecords(organizationId);
      res.json(records);
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  // DASHBOARD
  app.get("/api/dashboard/:organizationId", async (req, res) => {
    try {
      const { organizationId } = req.params;
      const organization = await storage.getOrganization(organizationId);
      if (!organization) {
        return res.status(404).json({ message: "Organization not found. Unable to load dashboard." });
      }

      const environmentalData =
        await storage.getEnvironmentalDataByOrganization(organizationId);

      const sectionData: Record<string, { energy: number; water: number }> = {};
      environmentalData.forEach((data) => {
        if (!sectionData[data.section]) {
          sectionData[data.section] = { energy: 0, water: 0 };
        }
        sectionData[data.section].energy += parseFloat(data.energyKwh);
        sectionData[data.section].water += parseFloat(data.waterLiters);
      });

      res.json({ organization, environmentalData, sectionData });
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  // GOALS
  app.get("/api/goals/:organizationId", async (req, res) => {
    try {
      const { organizationId } = req.params;
      const goals = await storage.getGoalsByOrganization(organizationId);
      res.json(goals);
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  app.post("/api/goals", async (req, res) => {
    try {
      const result = insertGoalSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({
          message: "Please check your goal information and try again.",
        });
      }
      const goal = await storage.createGoal(result.data);
      res.json(goal);
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  app.patch("/api/goals/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const goal = await storage.updateGoal(id, req.body);
      if (!goal) {
        return res.status(404).json({ message: "Goal not found. Unable to update." });
      }
      res.json(goal);
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  app.delete("/api/goals/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteGoal(id);
      if (!deleted) {
        return res.status(404).json({ message: "Goal not found. Unable to delete." });
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  // ANALYSIS
  app.get("/api/analysis/:organizationId", async (req, res) => {
    try {
      const { organizationId } = req.params;
      const usageRecords = await (storage as any).getUsageRecords(organizationId);
      const orgDetails = await (storage as any).getOrganizationDetails(organizationId);

      const studentCount = orgDetails?.student_count || 0;
      const staffCount = orgDetails?.staff_count || 0;
      const classrooms = orgDetails?.classrooms || 0;
      const peopleCount = studentCount + staffCount;

      let totalElectricity = 0;
      let totalWater = 0;

      // Only use the latest record's past month values
      if (usageRecords.length > 0) {
        const latestRecord = usageRecords[0]; // Records are sorted by created_at DESC
        totalElectricity = latestRecord.electricityPastMonth || 0;
        totalWater = latestRecord.waterPastMonth || 0;
      }

      const avgElectricityPerPerson = peopleCount > 0 ? totalElectricity / peopleCount : 0;
      const avgWaterPerPerson = peopleCount > 0 ? totalWater / peopleCount : 0;
      const avgElectricityPerStudent = studentCount > 0 ? totalElectricity / studentCount : 0;
      const avgWaterPerStudent = studentCount > 0 ? totalWater / studentCount : 0;
      const avgElectricityPerClassroom = classrooms > 0 ? totalElectricity / classrooms : 0;
      const avgWaterPerClassroom = classrooms > 0 ? totalWater / classrooms : 0;

      res.json({
        studentCount,
        staffCount,
        classrooms,
        peopleCount,
        totalElectricity,
        totalWater,
        avgElectricityPerPerson,
        avgWaterPerPerson,
        avgElectricityPerStudent,
        avgWaterPerStudent,
        avgElectricityPerClassroom,
        avgWaterPerClassroom,
      });
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  // FORECASTS
  app.get("/api/forecasts/:organizationId", async (req, res) => {
    try {
      const { organizationId } = req.params;
      const usageRecords = await (storage as any).getUsageRecords(organizationId);
      const organization = await storage.getOrganization(organizationId);
      if (!organization)
        return res.status(404).json({ message: "Organization not found. Unable to generate forecasts." });

      if (usageRecords.length === 0) {
        return res.json({
          electricityPastWeek: 0,
          electricityNextWeek: 0,
          waterPastWeek: 0,
          waterNextWeek: 0,
          electricityHistoricalData: [],
          waterHistoricalData: [],
        });
      }

      const electricityMonthValues: number[] = [];
      const electricityWeekValues: number[] = [];
      const waterMonthValues: number[] = [];
      const waterWeekValues: number[] = [];
      const dates: string[] = [];

      usageRecords.forEach((r: any) => {
        if (r.electricityPastMonth > 0) electricityMonthValues.push(r.electricityPastMonth);
        if (r.electricityPastWeek > 0) electricityWeekValues.push(r.electricityPastWeek);
        if (r.waterPastMonth > 0) waterMonthValues.push(r.waterPastMonth);
        if (r.waterPastWeek > 0) waterWeekValues.push(r.waterPastWeek);
        dates.push(new Date(r.createdAt).toLocaleDateString());
      });

      const calcForecast = (monthValues: number[], weekValues: number[]) => {
        if (weekValues.length === 0) return 0;
        
        if (weekValues.length === 1) {
          return weekValues[0];
        }
        
        if (weekValues.length === 2) {
          const recent = weekValues[weekValues.length - 1];
          const previous = weekValues[weekValues.length - 2];
          const trend = (recent - previous) / previous;
          const dampenedTrend = trend * 0.3;
          return recent * (1 + dampenedTrend);
        }
        
        const recentWeeks = weekValues.slice(-3);
        const avgRecent = recentWeeks.reduce((a, b) => a + b, 0) / recentWeeks.length;
        
        const lastWeek = weekValues[weekValues.length - 1];
        const secondLastWeek = weekValues[weekValues.length - 2];
        
        const shortTermTrend = (lastWeek - secondLastWeek) / secondLastWeek;
        const dampenedTrend = shortTermTrend * 0.25;
        
        const forecast = avgRecent * (1 + dampenedTrend);
        
        return Math.max(0, forecast);
      };

      const electricityPastWeek = electricityWeekValues.length > 0 
        ? electricityWeekValues[electricityWeekValues.length - 1] 
        : 0;
      const electricityNextWeek = calcForecast(electricityMonthValues, electricityWeekValues);

      const waterPastWeek = waterWeekValues.length > 0 
        ? waterWeekValues[waterWeekValues.length - 1] 
        : 0;
      const waterNextWeek = calcForecast(waterMonthValues, waterWeekValues);

      const electricityHistoricalData = electricityWeekValues.slice(-7).map((value, index) => ({
        period: `Week ${index - 7 + electricityWeekValues.length}`,
        value,
        date: dates[index] || '',
      }));

      const waterHistoricalData = waterWeekValues.slice(-7).map((value, index) => ({
        period: `Week ${index - 7 + waterWeekValues.length}`,
        value,
        date: dates[index] || '',
      }));

      res.json({
        electricityPastWeek,
        electricityNextWeek,
        waterPastWeek,
        waterNextWeek,
        electricityHistoricalData,
        waterHistoricalData,
      });
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  // LEADERBOARD
  app.get("/api/leaderboard", async (req, res) => {
    try {
      const organizations = await storage.getAllOrganizations();
      const leaderboard = [];

      for (const org of organizations) {
        const usageRecords = await (storage as any).getUsageRecords(org.id);
        
        if (usageRecords.length === 0) continue;

        let totalElectricity = 0;
        let totalWater = 0;
        
        usageRecords.forEach((record: any) => {
          if (record.electricityPastMonth) totalElectricity += record.electricityPastMonth;
          if (record.electricityPastWeek) totalElectricity += record.electricityPastWeek;
          if (record.waterPastMonth) totalWater += record.waterPastMonth;
          if (record.waterPastWeek) totalWater += record.waterPastWeek;
        });

        const orgDetails = await (storage as any).getOrganizationDetails(org.id);
        const studentCount = orgDetails?.student_count || 1;
        
        const efficiencyScore = (totalElectricity > 0 && totalWater > 0)
          ? Math.round(10000 / ((totalElectricity / studentCount) + (totalWater / (studentCount * 100))))
          : 0;

        leaderboard.push({
          id: org.id,
          name: org.name,
          score: efficiencyScore,
          totalEnergy: totalElectricity,
          totalWater: totalWater,
        });
      }

      leaderboard.sort((a, b) => b.score - a.score);
      res.json(leaderboard.slice(0, 10));
    } catch (error: any) {
      console.error('API error:', error);
      res.status(500).json({ message: getUserFriendlyError(error) });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
