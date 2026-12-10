"use client";

import { useState } from "react";
import { PlanInput } from "@/src/types";
import { planRequest } from "@/src/lib/pipeline";
import { DEMO_FAMILIES } from "@/src/lib/demoFamilies";
import PlanForm from "./components/PlanForm";
import ResultsPanel from "./components/ResultsPanel";
import type { PlanResult } from "@/src/types";

export default function Home() {
  const [language, setLanguage] = useState<"en" | "ar">("en");
  const [result, setResult] = useState<PlanResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleDemoFamily = (index: number) => {
    const demo = DEMO_FAMILIES[index];
    setLanguage((demo.input.language as "en" | "ar") || "en");
    handleSubmit(demo.input as any);
  };

  const handleSubmit = async (formData: Partial<PlanInput>) => {
    setLoading(true);
    try {
      const res = await planRequest({ ...formData, language });
      setResult(res);
    } catch (error) {
      console.error("Error:", error);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "ar" : "en");
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50"
      dir={language === "ar" ? "rtl" : "ltr"}
    >
      {/* Header */}
      <header className="border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {language === "en" ? "Family First-Home Planner" : "مخطط منزل الأسرة الأول"}
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                {language === "en"
                  ? "Coordinate family support for first-time home purchases"
                  : "تنسيق دعم الأسرة لشراء المنزل الأول للمرة الأولى"}
              </p>
            </div>
            <button
              onClick={toggleLanguage}
              className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              {language === "en" ? "العربية" : "English"}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Left Panel - Form */}
          <div>
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="mb-4 text-xl font-semibold text-gray-900">
                {language === "en" ? "Family Information" : "معلومات الأسرة"}
              </h2>

              {/* Demo Families Buttons */}
              <div className="mb-6 border-b pb-4">
                <p className="mb-2 text-sm font-medium text-gray-700">
                  {language === "en" ? "Load Demo Family:" : "تحميل عائلة توضيحية:"}
                </p>
                <div className="space-y-2">
                  {DEMO_FAMILIES.map((family, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleDemoFamily(idx)}
                      className="w-full rounded bg-gray-200 px-3 py-2 text-left text-sm hover:bg-gray-300"
                    >
                      {family.name}
                    </button>
                  ))}
                </div>
              </div>

              <PlanForm
                onSubmit={handleSubmit}
                loading={loading}
                language={language}
              />
            </div>
          </div>

          {/* Right Panel - Results */}
          <div>
            {result ? (
              <ResultsPanel result={result} language={language} />
            ) : (
              <div className="rounded-lg bg-white p-6 shadow">
                <p className="text-center text-gray-500">
                  {language === "en"
                    ? "Complete the form and click 'Generate Plan' to see results"
                    : "أكمل النموذج وانقر على 'إنشاء الخطة' لرؤية النتائج"}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 rounded-lg bg-yellow-50 p-4 text-sm text-gray-700">
          <p className="font-semibold">⚠️ Disclaimer</p>
          <p className="mt-1">
            {language === "en"
              ? "This is an educational prototype for demonstration purposes only. It is not financial, tax, legal, or real-estate advice. Please review all recommendations with qualified professionals before making any decisions. No data is stored or collected."
              : "هذا نموذج توضيحي تعليمي فقط. إنه ليس نصيحة مالية أو ضريبية أو قانونية أو عقارية. يرجى مراجعة جميع التوصيات مع المتخصصين المؤهلين قبل اتخاذ أي قرارات. لا يتم تخزين أو جمع أي بيانات."}
          </p>
        </div>
      </main>
    </div>
  );
}
