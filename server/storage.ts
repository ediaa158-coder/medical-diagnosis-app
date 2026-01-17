import { type User, type InsertUser, type Doctor, type InsertDoctor } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Doctor operations
  getAllDoctors(): Promise<Doctor[]>;
  getDoctor(id: number): Promise<Doctor | undefined>;
  getDoctorsBySpecialties(specialties: string[]): Promise<Doctor[]>;
  createDoctor(doctor: InsertDoctor): Promise<Doctor>;
  updateDoctor(id: number, doctor: Partial<InsertDoctor>): Promise<Doctor | undefined>;
  deleteDoctor(id: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private doctors: Map<number, Doctor>;
  private doctorIdCounter: number;

  constructor() {
    this.users = new Map();
    this.doctors = new Map();
    this.doctorIdCounter = 1;
    
    // Add some sample doctors
    this.seedDoctors();
  }

  private seedDoctors() {
    const sampleDoctors: InsertDoctor[] = [
      {
        name: "د. أحمد محمد",
        specialty: "طب عام",
        phone: "01012345678",
        address: "شارع التحرير، عمارة 15",
        city: "القاهرة",
        latitude: 30.0444,
        longitude: 31.2357,
        rating: 4.8,
        imageUrl: null,
      },
      {
        name: "د. سارة أحمد",
        specialty: "طب أطفال",
        phone: "01123456789",
        address: "شارع المعادي، برج النيل",
        city: "القاهرة",
        latitude: 29.9626,
        longitude: 31.2497,
        rating: 4.9,
        imageUrl: null,
      },
      {
        name: "د. محمود علي",
        specialty: "طب باطني",
        phone: "01234567890",
        address: "شارع الهرم، مجمع الأطباء",
        city: "الجيزة",
        latitude: 29.9857,
        longitude: 31.1342,
        rating: 4.7,
        imageUrl: null,
      },
      {
        name: "د. فاطمة حسن",
        specialty: "طب قلب",
        phone: "01098765432",
        address: "شارع الكورنيش، مستشفى النور",
        city: "الإسكندرية",
        latitude: 31.2001,
        longitude: 29.9187,
        rating: 4.9,
        imageUrl: null,
      },
      {
        name: "د. عمر خالد",
        specialty: "طب أعصاب",
        phone: "01112223344",
        address: "المنشية، مركز الأعصاب",
        city: "الإسكندرية",
        latitude: 31.1963,
        longitude: 29.8925,
        rating: 4.6,
        imageUrl: null,
      },
      {
        name: "د. نورا محمود",
        specialty: "طب عيون",
        phone: "01556677889",
        address: "شارع طلعت حرب، الدور الخامس",
        city: "القاهرة",
        latitude: 30.0459,
        longitude: 31.2398,
        rating: 4.8,
        imageUrl: null,
      },
      {
        name: "د. كريم إبراهيم",
        specialty: "طب عظام",
        phone: "01223344556",
        address: "مدينة نصر، الحي السابع",
        city: "القاهرة",
        latitude: 30.0511,
        longitude: 31.3656,
        rating: 4.5,
        imageUrl: null,
      },
      {
        name: "د. ليلى أحمد",
        specialty: "طب جلدية",
        phone: "01099887766",
        address: "الزمالك، شارع 26 يوليو",
        city: "القاهرة",
        latitude: 30.0609,
        longitude: 31.2194,
        rating: 4.7,
        imageUrl: null,
      },
    ];

    for (const doc of sampleDoctors) {
      const id = this.doctorIdCounter++;
      this.doctors.set(id, { ...doc, id, rating: doc.rating ?? 4.5, imageUrl: doc.imageUrl ?? null });
    }
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAllDoctors(): Promise<Doctor[]> {
    return Array.from(this.doctors.values());
  }

  async getDoctor(id: number): Promise<Doctor | undefined> {
    return this.doctors.get(id);
  }

  async getDoctorsBySpecialties(specialties: string[]): Promise<Doctor[]> {
    const allDoctors = Array.from(this.doctors.values());
    if (specialties.length === 0) {
      return allDoctors;
    }
    return allDoctors.filter((doc) => specialties.includes(doc.specialty));
  }

  async createDoctor(insertDoctor: InsertDoctor): Promise<Doctor> {
    const id = this.doctorIdCounter++;
    const doctor: Doctor = { 
      ...insertDoctor, 
      id,
      rating: insertDoctor.rating ?? 4.5,
      imageUrl: insertDoctor.imageUrl ?? null,
    };
    this.doctors.set(id, doctor);
    return doctor;
  }

  async updateDoctor(id: number, updates: Partial<InsertDoctor>): Promise<Doctor | undefined> {
    const existing = this.doctors.get(id);
    if (!existing) return undefined;
    
    const updated: Doctor = { ...existing, ...updates };
    this.doctors.set(id, updated);
    return updated;
  }

  async deleteDoctor(id: number): Promise<boolean> {
    return this.doctors.delete(id);
  }
}

export const storage = new MemStorage();
