import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDoctorSchema, type SymptomAnalysis } from "@shared/schema";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// Calculate distance between two points using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Map Arabic specialties to English for AI
const specialtyMap: Record<string, string[]> = {
  "general": ["طب عام", "طب باطني"],
  "pediatrics": ["طب أطفال"],
  "cardiology": ["طب قلب"],
  "neurology": ["طب أعصاب"],
  "ophthalmology": ["طب عيون"],
  "orthopedics": ["طب عظام"],
  "dermatology": ["طب جلدية"],
  "ent": ["طب أنف وأذن وحنجرة"],
  "gynecology": ["طب نساء وتوليد"],
  "surgery": ["جراحة عامة"],
  "psychiatry": ["طب نفسي"],
  "dentistry": ["طب أسنان"],
  "urology": ["طب مسالك بولية"],
  "gastroenterology": ["طب الجهاز الهضمي"],
  "endocrinology": ["طب الغدد الصماء"],
  "oncology": ["طب الأورام"],
  "emergency": ["طب طوارئ"],
  "rheumatology": ["طب الروماتيزم"],
};

function mapSpecialtiesFromAI(aiSpecialties: string[]): string[] {
  const arabicSpecialties: string[] = [];
  for (const spec of aiSpecialties) {
    const lowerSpec = spec.toLowerCase();
    for (const [key, values] of Object.entries(specialtyMap)) {
      if (lowerSpec.includes(key) || key.includes(lowerSpec)) {
        arabicSpecialties.push(...values);
      }
    }
  }
  // If no match found, return general specialties
  if (arabicSpecialties.length === 0) {
    arabicSpecialties.push("طب عام", "طب باطني");
  }
  return [...new Set(arabicSpecialties)];
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ============ Doctor CRUD Routes ============
  
  // Get all doctors
  app.get("/api/doctors", async (req, res) => {
    try {
      const doctors = await storage.getAllDoctors();
      res.json(doctors);
    } catch (error) {
      console.error("Error fetching doctors:", error);
      res.status(500).json({ error: "Failed to fetch doctors" });
    }
  });

  // Get single doctor
  app.get("/api/doctors/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const doctor = await storage.getDoctor(id);
      if (!doctor) {
        return res.status(404).json({ error: "Doctor not found" });
      }
      res.json(doctor);
    } catch (error) {
      console.error("Error fetching doctor:", error);
      res.status(500).json({ error: "Failed to fetch doctor" });
    }
  });

  // Create doctor
  app.post("/api/doctors", async (req, res) => {
    try {
      const parsed = insertDoctorSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid doctor data", details: parsed.error.errors });
      }
      const doctor = await storage.createDoctor(parsed.data);
      res.status(201).json(doctor);
    } catch (error) {
      console.error("Error creating doctor:", error);
      res.status(500).json({ error: "Failed to create doctor" });
    }
  });

  // Update doctor
  app.patch("/api/doctors/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const parsed = insertDoctorSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid doctor data", details: parsed.error.errors });
      }
      const doctor = await storage.updateDoctor(id, parsed.data);
      if (!doctor) {
        return res.status(404).json({ error: "Doctor not found" });
      }
      res.json(doctor);
    } catch (error) {
      console.error("Error updating doctor:", error);
      res.status(500).json({ error: "Failed to update doctor" });
    }
  });

  // Delete doctor
  app.delete("/api/doctors/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = await storage.deleteDoctor(id);
      if (!deleted) {
        return res.status(404).json({ error: "Doctor not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting doctor:", error);
      res.status(500).json({ error: "Failed to delete doctor" });
    }
  });

  // ============ Symptom Analysis Route ============
  
  app.post("/api/analyze-symptoms", async (req, res) => {
    try {
      const { symptoms, latitude, longitude } = req.body;

      if (!symptoms || typeof symptoms !== "string" || symptoms.trim().length === 0) {
        return res.status(400).json({ error: "Symptoms are required" });
      }

      console.log("Analyzing symptoms:", symptoms.substring(0, 100));
      console.log("AI_INTEGRATIONS_OPENAI_BASE_URL:", process.env.AI_INTEGRATIONS_OPENAI_BASE_URL ? "set" : "not set");
      console.log("AI_INTEGRATIONS_OPENAI_API_KEY:", process.env.AI_INTEGRATIONS_OPENAI_API_KEY ? "set" : "not set");

      let analysis: SymptomAnalysis;

      try {
        // Call OpenAI for symptom analysis
        const completion = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content: `أنت طبيب مساعد ذكي. مهمتك تحليل الأعراض التي يصفها المريض وتقديم تشخيص أولي محتمل.

يجب أن ترد بتنسيق JSON بالشكل التالي:
{
  "possibleConditions": [
    {
      "name": "اسم الحالة بالعربية",
      "probability": "نسبة الاحتمال مثل: مرتفع، متوسط، منخفض",
      "description": "وصف مختصر للحالة",
      "severity": "low أو medium أو high"
    }
  ],
  "recommendedSpecialties": ["التخصصات الطبية المقترحة بالإنجليزية مثل: general, cardiology, neurology"],
  "urgencyLevel": "routine أو soon أو urgent",
  "generalAdvice": "نصيحة عامة للمريض"
}

قواعد مهمة:
- قدم 2-4 حالات محتملة كحد أقصى
- كن حذراً ومسؤولاً في التشخيص
- انصح دائماً بزيارة الطبيب للتأكد
- التخصصات يجب أن تكون بالإنجليزية: general, pediatrics, cardiology, neurology, ophthalmology, orthopedics, dermatology, ent, gynecology, surgery, psychiatry, dentistry, urology, gastroenterology, endocrinology, oncology, emergency, rheumatology`,
            },
            {
              role: "user",
              content: `الأعراض التي أشعر بها: ${symptoms}`,
            },
          ],
          response_format: { type: "json_object" },
          max_tokens: 1024,
        });

        console.log("AI Response received:", completion.choices?.length, "choices");
        
        const content = completion.choices[0]?.message?.content;
        if (!content) {
          console.error("No content in AI response:", JSON.stringify(completion));
          throw new Error("No response from AI");
        }

        console.log("Parsing AI response...");
        analysis = JSON.parse(content) as SymptomAnalysis;
        console.log("Analysis parsed successfully");
      } catch (aiError) {
        console.error("AI Error:", aiError);
        // Provide a fallback analysis for common symptoms
        analysis = createFallbackAnalysis(symptoms);
      }

      // Map AI specialties to Arabic and get doctors
      const arabicSpecialties = mapSpecialtiesFromAI(analysis.recommendedSpecialties);
      let doctors = await storage.getDoctorsBySpecialties(arabicSpecialties);

      // Also update the response with Arabic specialties
      analysis.recommendedSpecialties = arabicSpecialties;

      // Filter and sort doctors by distance if user location provided
      const MAX_DISTANCE_KM = 50; // Maximum distance in kilometers
      
      if (latitude !== undefined && longitude !== undefined && typeof latitude === "number" && typeof longitude === "number") {
        // Calculate distance for each doctor
        doctors = doctors.map((doc) => ({
          ...doc,
          distance: calculateDistance(latitude, longitude, doc.latitude, doc.longitude),
        }));
        
        // Filter doctors within MAX_DISTANCE_KM
        const nearbyDoctors = doctors.filter((doc) => (doc as any).distance <= MAX_DISTANCE_KM);
        
        // If we have nearby doctors, use them; otherwise show closest 5
        if (nearbyDoctors.length > 0) {
          doctors = nearbyDoctors.sort((a, b) => (a as any).distance - (b as any).distance);
        } else {
          // No nearby doctors, show the closest 5 with a note
          doctors = doctors.sort((a, b) => (a as any).distance - (b as any).distance).slice(0, 5);
        }
      }

      res.json({ analysis, doctors });
    } catch (error) {
      console.error("Error analyzing symptoms:", error);
      res.status(500).json({ error: "Failed to analyze symptoms" });
    }
  });

  // Fallback analysis when AI is unavailable
  function createFallbackAnalysis(symptoms: string): SymptomAnalysis {
    const lowerSymptoms = symptoms.toLowerCase();
    const conditions: SymptomAnalysis["possibleConditions"] = [];
    const specialties: string[] = ["general"];

    if (lowerSymptoms.includes("صداع") || lowerSymptoms.includes("رأس")) {
      conditions.push({
        name: "صداع توتري",
        probability: "مرتفع",
        description: "صداع ناتج عن التوتر والإجهاد، وهو أكثر أنواع الصداع شيوعاً",
        severity: "low",
      });
      if (lowerSymptoms.includes("شديد") || lowerSymptoms.includes("قوي")) {
        conditions.push({
          name: "صداع نصفي (شقيقة)",
          probability: "متوسط",
          description: "صداع نابض يصيب عادة جانب واحد من الرأس",
          severity: "medium",
        });
        specialties.push("neurology");
      }
    }

    if (lowerSymptoms.includes("حمى") || lowerSymptoms.includes("سخونة") || lowerSymptoms.includes("حرارة")) {
      conditions.push({
        name: "التهاب فيروسي",
        probability: "مرتفع",
        description: "عدوى فيروسية شائعة تسبب ارتفاع درجة الحرارة",
        severity: "low",
      });
    }

    if (lowerSymptoms.includes("ألم") && (lowerSymptoms.includes("صدر") || lowerSymptoms.includes("قلب"))) {
      conditions.push({
        name: "ألم عضلي في الصدر",
        probability: "متوسط",
        description: "قد يكون ناتج عن إجهاد العضلات أو التوتر",
        severity: "medium",
      });
      specialties.push("cardiology");
    }

    if (lowerSymptoms.includes("كحة") || lowerSymptoms.includes("سعال") || lowerSymptoms.includes("زكام")) {
      conditions.push({
        name: "نزلة برد",
        probability: "مرتفع",
        description: "عدوى فيروسية تصيب الجهاز التنفسي العلوي",
        severity: "low",
      });
    }

    // Default condition if nothing matches
    if (conditions.length === 0) {
      conditions.push({
        name: "أعراض عامة",
        probability: "غير محدد",
        description: "يُنصح بمراجعة طبيب للحصول على تشخيص دقيق",
        severity: "low",
      });
    }

    return {
      possibleConditions: conditions.slice(0, 3),
      recommendedSpecialties: specialties,
      urgencyLevel: conditions.some(c => c.severity === "high") ? "urgent" : 
                    conditions.some(c => c.severity === "medium") ? "soon" : "routine",
      generalAdvice: "يُنصح بزيارة طبيب متخصص للحصول على تشخيص دقيق وعلاج مناسب. تناول الراحة الكافية واشرب السوائل بكثرة.",
    };
  }

  return httpServer;
}
