import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import { 
  Stethoscope, 
  Send, 
  AlertCircle, 
  Clock, 
  MapPin, 
  Phone, 
  Star,
  Activity,
  Heart,
  Shield
} from "lucide-react";
import type { Doctor, SymptomAnalysis } from "@shared/schema";

interface AnalysisResult {
  analysis: SymptomAnalysis;
  doctors: Doctor[];
}

export default function Home() {
  const [symptoms, setSymptoms] = useState("");
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState("");

  const analysisMutation = useMutation({
    mutationFn: async (data: { symptoms: string; latitude?: number; longitude?: number }) => {
      const res = await apiRequest("POST", "/api/analyze-symptoms", data);
      return res.json() as Promise<AnalysisResult>;
    },
  });

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setLocationError("");
        },
        () => {
          setLocationError("لم نتمكن من تحديد موقعك. سيتم عرض جميع الأطباء.");
        }
      );
    } else {
      setLocationError("المتصفح لا يدعم تحديد الموقع.");
    }
  };

  const handleSubmit = () => {
    if (!symptoms.trim()) return;
    analysisMutation.mutate({
      symptoms,
      latitude: userLocation?.lat,
      longitude: userLocation?.lng,
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      case "medium":
        return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      default:
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    }
  };

  const getUrgencyInfo = (urgency: string) => {
    switch (urgency) {
      case "urgent":
        return { color: "text-red-600 dark:text-red-400", text: "عاجل - يُنصح بزيارة الطبيب فوراً" };
      case "soon":
        return { color: "text-amber-600 dark:text-amber-400", text: "قريباً - يُنصح بزيارة الطبيب خلال أيام" };
      default:
        return { color: "text-green-600 dark:text-green-400", text: "روتيني - يمكنك حجز موعد عادي" };
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/20 to-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold text-foreground">طبيبك</h1>
          </div>
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-primary" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Hero Section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent mb-6">
            <Activity className="w-4 h-4 text-accent-foreground" />
            <span className="text-sm font-medium text-accent-foreground">تشخيص ذكي بالذكاء الاصطناعي</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            اكتشف حالتك الصحية
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            اكتب الأعراض التي تشعر بها وسنساعدك في معرفة التشخيص المحتمل وأقرب الأطباء المتخصصين
          </p>
        </div>

        {/* Symptom Input Card */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              صف أعراضك
            </CardTitle>
            <CardDescription>
              اكتب بالتفصيل ما تشعر به من أعراض (مثل: صداع، حمى، ألم في الصدر...)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="مثال: أعاني من صداع شديد منذ 3 أيام مع ألم في الرقبة وحساسية من الضوء..."
              className="min-h-32 text-base resize-none"
              data-testid="textarea-symptoms"
            />
            
            <div className="flex flex-wrap gap-3 items-center">
              <Button
                variant="outline"
                onClick={handleGetLocation}
                className="gap-2"
                data-testid="button-location"
              >
                <MapPin className="w-4 h-4" />
                {userLocation ? "تم تحديد الموقع" : "حدد موقعك"}
              </Button>
              {userLocation && (
                <Badge variant="secondary" className="gap-1">
                  <MapPin className="w-3 h-3" />
                  الموقع محدد
                </Badge>
              )}
              {locationError && (
                <span className="text-sm text-muted-foreground">{locationError}</span>
              )}
            </div>

            <Button
              onClick={handleSubmit}
              disabled={!symptoms.trim() || analysisMutation.isPending}
              className="w-full gap-2"
              size="lg"
              data-testid="button-analyze"
            >
              {analysisMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  جاري التحليل...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  تحليل الأعراض
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Loading State */}
        {analysisMutation.isPending && (
          <div className="space-y-6" data-testid="loading-state">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-40" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          </div>
        )}

        {/* Error State */}
        {analysisMutation.isError && (
          <Card className="border-destructive/50 bg-destructive/5" data-testid="error-state">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3 text-destructive">
                <AlertCircle className="w-5 h-5" />
                <p>حدث خطأ أثناء تحليل الأعراض. يرجى المحاولة مرة أخرى.</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Analysis Results */}
        {analysisMutation.isSuccess && analysisMutation.data && (
          <div className="space-y-8" data-testid="analysis-results">
            {/* Diagnosis Section */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" />
                  التشخيص المحتمل
                </CardTitle>
                <div className={`flex items-center gap-2 mt-2 ${getUrgencyInfo(analysisMutation.data.analysis.urgencyLevel).color}`}>
                  <Clock className="w-4 h-4" />
                  <span className="font-medium">{getUrgencyInfo(analysisMutation.data.analysis.urgencyLevel).text}</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {analysisMutation.data.analysis.possibleConditions.map((condition, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-lg bg-muted/50 border border-border"
                    data-testid={`condition-${index}`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <h4 className="font-semibold text-foreground">{condition.name}</h4>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge className={getSeverityColor(condition.severity)}>
                          {condition.severity === "high" ? "شديد" : condition.severity === "medium" ? "متوسط" : "خفيف"}
                        </Badge>
                        <Badge variant="outline">{condition.probability}</Badge>
                      </div>
                    </div>
                    <p className="text-muted-foreground text-sm">{condition.description}</p>
                  </div>
                ))}

                <div className="pt-4 border-t">
                  <h4 className="font-medium text-foreground mb-2">نصيحة عامة:</h4>
                  <p className="text-muted-foreground">{analysisMutation.data.analysis.generalAdvice}</p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="text-sm text-muted-foreground">التخصصات المقترحة:</span>
                  {analysisMutation.data.analysis.recommendedSpecialties.map((spec, i) => (
                    <Badge key={i} variant="secondary">{spec}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Doctors Section */}
            <div>
              <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                الأطباء المتخصصون {userLocation && "(من الأقرب إلى الأبعد)"}
              </h3>

              {analysisMutation.data.doctors.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    لا يوجد أطباء متاحين حالياً في التخصصات المقترحة
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {analysisMutation.data.doctors.map((doctor, index) => (
                    <Card key={doctor.id} className="hover-elevate" data-testid={`doctor-card-${doctor.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4">
                          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                            {doctor.imageUrl ? (
                              <img
                                src={doctor.imageUrl}
                                alt={doctor.name}
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <Stethoscope className="w-7 h-7 text-primary" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h4 className="font-semibold text-foreground">{doctor.name}</h4>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                {(doctor as any).distance !== undefined && (
                                  <Badge variant="outline" className="text-xs">
                                    {(doctor as any).distance < 1 
                                      ? `${Math.round((doctor as any).distance * 1000)} م`
                                      : `${(doctor as any).distance.toFixed(1)} كم`
                                    }
                                  </Badge>
                                )}
                                {index === 0 && userLocation && (
                                  <Badge variant="default">الأقرب</Badge>
                                )}
                              </div>
                            </div>
                            <Badge variant="secondary" className="mb-2">{doctor.specialty}</Badge>
                            <div className="space-y-1 text-sm text-muted-foreground">
                              <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 flex-shrink-0" />
                                <span className="truncate">{doctor.address}، {doctor.city}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 flex-shrink-0" />
                                <span dir="ltr">{doctor.phone}</span>
                              </div>
                              {doctor.rating && (
                                <div className="flex items-center gap-2">
                                  <Star className="w-4 h-4 flex-shrink-0 text-amber-500 fill-amber-500" />
                                  <span>{doctor.rating.toFixed(1)}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Disclaimer */}
            <Card className="bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800">
              <CardContent className="py-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-800 dark:text-amber-200">
                    <strong>تنبيه:</strong> هذا التشخيص مبني على الذكاء الاصطناعي ولا يُغني عن استشارة طبيب متخصص. 
                    يرجى مراجعة طبيب للحصول على تشخيص دقيق وعلاج مناسب.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Features Section (when no results) */}
        {!analysisMutation.data && !analysisMutation.isPending && (
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <Card className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Activity className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">تحليل ذكي</h3>
              <p className="text-sm text-muted-foreground">
                تحليل الأعراض باستخدام أحدث تقنيات الذكاء الاصطناعي
              </p>
            </Card>
            <Card className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">أقرب الأطباء</h3>
              <p className="text-sm text-muted-foreground">
                عرض الأطباء المتخصصين مرتبين حسب قربهم من موقعك
              </p>
            </Card>
            <Card className="text-center p-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">خصوصية تامة</h3>
              <p className="text-sm text-muted-foreground">
                بياناتك الصحية آمنة ولا يتم تخزينها أو مشاركتها
              </p>
            </Card>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>طبيبك - خدمة تشخيص الأعراض الطبية</p>
          <p className="mt-1">هذه الخدمة للإرشاد فقط ولا تُغني عن الاستشارة الطبية</p>
        </div>
      </footer>
    </div>
  );
}
