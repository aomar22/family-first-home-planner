"use client";

import { useState } from "react";
import { PlanResult } from "@/src/types";
import NumbersPanel from "./NumbersPanel";
import ReactMarkdown from "react-markdown";

interface ResultsPanelProps {
  result: PlanResult;
  language: "en" | "ar";
}

type TabType = "plan" | "tax" | "estate" | "advisor";

export default function ResultsPanel({ result, language }: ResultsPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>("plan");

  const tabs: { id: TabType; label: { en: string; ar: string } }[] = [
    {
      id: "plan",
      label: { en: "Family Plan", ar: "خطة الأسرة" },
    },
    {
      id: "tax",
      label: { en: "Tax Team Note", ar: "ملاحظة فريق الضرائب" },
    },
    {
      id: "estate",
      label: { en: "Estate Team Note", ar: "ملاحظة فريق العقارات" },
    },
    {
      id: "advisor",
      label: { en: "Advisor Brief", ar: "ملخص المستشار" },
    },
  ];

  const badge =
    result.checksPassedBadge === "passed"
      ? { text: language === "en" ? "✅ Checks Passed" : "✅ اجتياز الفحوصات", color: "bg-green-100 text-green-800" }
      : { text: language === "en" ? "⚠️ Needs Advisor Review" : "⚠️ يتطلب مراجعة المستشار", color: "bg-yellow-100 text-yellow-800" };

  return (
    <div className="space-y-6">
      {/* Validation Errors */}
      {result.validationErrors.length > 0 && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4">
          <h3 className="font-semibold text-red-900">
            {language === "en" ? "Validation Errors" : "أخطاء التحقق"}
          </h3>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-red-800">
            {result.validationErrors.map((error, idx) => (
              <li key={idx}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {result.validationPassed && (
        <>
          {/* Badge */}
          <div className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${badge.color}`}>
            {badge.text}
          </div>

          {/* Numbers Panel */}
          <NumbersPanel calculated={result.calculated} language={language} />

          {/* Tabs */}
          <div className="rounded-lg bg-white shadow">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-1 px-6" aria-label="Tabs">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`${
                      activeTab === tab.id
                        ? "border-b-2 border-blue-500 bg-blue-50 text-blue-700"
                        : "text-gray-600 hover:text-gray-900"
                    } whitespace-nowrap px-4 py-3 text-sm font-medium`}
                  >
                    {tab.label[language]}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-6">
              {activeTab === "plan" && (
                <div>
                  {result.llmExplanation ? (
                    <div className="text-sm text-gray-700 leading-relaxed">
                      <ReactMarkdown>
                        {result.llmExplanation}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <div className="rounded bg-blue-50 p-3 text-sm text-blue-800">
                      {language === "en"
                        ? "AI explanation not yet generated. Using calculated values above."
                        : "لم يتم توليد شرح AI بعد. استخدام القيم المحسوبة أعلاه."}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "tax" && (
                <div className="text-sm text-gray-700 leading-relaxed">
                  <ReactMarkdown>
                    {result.taxTeamNote}
                  </ReactMarkdown>
                </div>
              )}

              {activeTab === "estate" && (
                <div className="text-sm text-gray-700 leading-relaxed">
                  <ReactMarkdown>
                    {result.estateTeamNote}
                  </ReactMarkdown>
                </div>
              )}

              {activeTab === "advisor" && (
                <div className="text-sm text-gray-700 leading-relaxed">
                  <ReactMarkdown>
                    {result.advisorBrief}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
