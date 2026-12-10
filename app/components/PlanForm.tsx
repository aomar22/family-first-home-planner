"use client";

import { useState } from "react";
import { PlanInput, Buyer } from "@/src/types";

interface PlanFormProps {
  onSubmit: (data: Partial<PlanInput>) => Promise<void>;
  loading: boolean;
  language: "en" | "ar";
}

export default function PlanForm({ onSubmit, loading, language }: PlanFormProps) {
  const [formData, setFormData] = useState<Partial<PlanInput>>({
    targetHomePrice: 500000,
    homeInToronto: true,
    buyers: [
      { id: "child1", role: "child", firstTimeBuyer: true, ownershipShare: 100 },
    ],
    parentGift: 0,
    childFhsaOpen: false,
    childFhsaBalance: 0,
    childFhsaMonthlyContribution: 0,
    childRrspAvailable: 0,
    otherSavings: 0,
    targetPurchaseMonth: new Date().getMonth() + 1,
    targetPurchaseYear: new Date().getFullYear() + 1,
    parentsHaveWill: "not_sure",
    financingPreference: "not_sure",
  });

  const labels = {
    en: {
      targetHomePrice: "Target Home Price (CAD)",
      homeInToronto: "Home in City of Toronto?",
      buyers: "Buyers",
      addBuyer: "Add Buyer",
      parentGift: "Parent Gift Toward Down Payment (CAD)",
      childFhsaOpen: "Child's FHSA Open?",
      childFhsaBalance: "Child's FHSA Current Balance (CAD)",
      childFhsaMonthly: "Child's FHSA Monthly Contribution (CAD)",
      childRrspAvailable: "Child's RRSP Available for HBP (CAD)",
      otherSavings: "Other Savings for Purchase (CAD)",
      targetDate: "Target Purchase Date",
      willStatus: "Do Parents Have a Will?",
      financingPref: "Financing Preference",
      generatePlan: "Generate Plan",
      role: "Role",
      firstTimeBuyer: "First-Time Buyer?",
      ownershipShare: "Ownership Share (%)",
      remove: "Remove",
    },
    ar: {
      targetHomePrice: "سعر المنزل المستهدف (دولار كندي)",
      homeInToronto: "المنزل في مدينة تورنتو؟",
      buyers: "المشترون",
      addBuyer: "إضافة مشتري",
      parentGift: "هدية الوالدين نحو الدفعة الأولى (دولار كندي)",
      childFhsaOpen: "FHSA الخاص بالطفل مفتوح؟",
      childFhsaBalance: "رصيد FHSA الحالي للطفل (دولار كندي)",
      childFhsaMonthly: "مساهمة FHSA الشهرية للطفل (دولار كندي)",
      childRrspAvailable: "RRSP الخاص بالطفل المتاح لـ HBP (دولار كندي)",
      otherSavings: "المدخرات الأخرى للشراء (دولار كندي)",
      targetDate: "تاريخ الشراء المستهدف",
      willStatus: "هل لدى الوالدين وصية؟",
      financingPref: "تفضيل التمويل",
      generatePlan: "توليد الخطة",
      role: "الدور",
      firstTimeBuyer: "مشتري لأول مرة؟",
      ownershipShare: "نسبة الملكية (%)",
      remove: "إزالة",
    },
  };

  const l = labels[language];

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleBuyerChange = (index: number, field: string, value: any) => {
    const newBuyers = [...(formData.buyers || [])];
    newBuyers[index] = { ...newBuyers[index], [field]: value };
    setFormData((prev) => ({ ...prev, buyers: newBuyers }));
  };

  const addBuyer = () => {
    const newBuyer: Buyer = {
      id: `buyer${Date.now()}`,
      role: "parent",
      firstTimeBuyer: false,
      ownershipShare: 0,
    };
    setFormData((prev) => ({
      ...prev,
      buyers: [...(prev.buyers || []), newBuyer],
    }));
  };

  const removeBuyer = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      buyers: prev.buyers?.filter((_, i) => i !== index) || [],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            {l.targetHomePrice}
          </label>
          <input
            type="number"
            value={formData.targetHomePrice || 0}
            onChange={(e) =>
              handleChange("targetHomePrice", Number(e.target.value))
            }
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.homeInToronto || false}
              onChange={(e) =>
                handleChange("homeInToronto", e.target.checked)
              }
              className="rounded"
            />
            <span className="text-sm font-medium text-gray-700">
              {l.homeInToronto}
            </span>
          </label>
        </div>
      </div>

      {/* Buyers */}
      <div className="border-t pt-4">
        <h3 className="mb-4 font-semibold text-gray-900">{l.buyers}</h3>
        {formData.buyers?.map((buyer, idx) => (
          <div key={buyer.id} className="mb-4 rounded bg-gray-50 p-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-gray-700">
                  {l.role}
                </label>
                <select
                  value={buyer.role}
                  onChange={(e) =>
                    handleBuyerChange(idx, "role", e.target.value)
                  }
                  className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
                >
                  <option value="parent">Parent</option>
                  <option value="child">Child</option>
                  <option value="spouse_of_child">Spouse of Child</option>
                </select>
              </div>
              <div>
                <label className="flex items-center space-x-1">
                  <input
                    type="checkbox"
                    checked={buyer.firstTimeBuyer || false}
                    onChange={(e) =>
                      handleBuyerChange(idx, "firstTimeBuyer", e.target.checked)
                    }
                    className="rounded"
                  />
                  <span className="text-xs font-medium text-gray-700">
                    {l.firstTimeBuyer}
                  </span>
                </label>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700">
                  {l.ownershipShare}
                </label>
                <input
                  type="number"
                  value={buyer.ownershipShare || 0}
                  onChange={(e) =>
                    handleBuyerChange(idx, "ownershipShare", Number(e.target.value))
                  }
                  className="mt-1 w-full rounded border border-gray-300 px-2 py-1 text-sm"
                />
              </div>
              {formData.buyers!.length > 1 && (
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => removeBuyer(idx)}
                    className="w-full rounded bg-red-100 px-2 py-1 text-xs text-red-700 hover:bg-red-200"
                  >
                    {l.remove}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {(formData.buyers?.length || 0) < 3 && (
          <button
            type="button"
            onClick={addBuyer}
            className="text-sm text-blue-600 hover:underline"
          >
            + {l.addBuyer}
          </button>
        )}
      </div>

      {/* Funds */}
      <div className="border-t pt-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            {l.parentGift}
          </label>
          <input
            type="number"
            value={formData.parentGift || 0}
            onChange={(e) => handleChange("parentGift", Number(e.target.value))}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.childFhsaOpen || false}
              onChange={(e) =>
                handleChange("childFhsaOpen", e.target.checked)
              }
              className="rounded"
            />
            <span className="text-sm font-medium text-gray-700">
              {l.childFhsaOpen}
            </span>
          </label>
        </div>

        {formData.childFhsaOpen && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                {l.childFhsaBalance}
              </label>
              <input
                type="number"
                value={formData.childFhsaBalance || 0}
                onChange={(e) =>
                  handleChange("childFhsaBalance", Number(e.target.value))
                }
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                {l.childFhsaMonthly}
              </label>
              <input
                type="number"
                value={formData.childFhsaMonthlyContribution || 0}
                onChange={(e) =>
                  handleChange("childFhsaMonthlyContribution", Number(e.target.value))
                }
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
              />
            </div>
          </>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700">
            {l.childRrspAvailable}
          </label>
          <input
            type="number"
            value={formData.childRrspAvailable || 0}
            onChange={(e) =>
              handleChange("childRrspAvailable", Number(e.target.value))
            }
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            {l.otherSavings}
          </label>
          <input
            type="number"
            value={formData.otherSavings || 0}
            onChange={(e) =>
              handleChange("otherSavings", Number(e.target.value))
            }
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
          />
        </div>
      </div>

      {/* Timeline & Estate */}
      <div className="border-t pt-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            {l.targetDate}
          </label>
          <div className="mt-1 grid grid-cols-2 gap-2">
            <select
              value={formData.targetPurchaseMonth || 1}
              onChange={(e) =>
                handleChange("targetPurchaseMonth", Number(e.target.value))
              }
              className="rounded border border-gray-300 px-3 py-2"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {new Date(2024, m - 1).toLocaleString(language === "ar" ? "ar" : "en", {
                    month: "long",
                  })}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={formData.targetPurchaseYear || 2025}
              onChange={(e) =>
                handleChange("targetPurchaseYear", Number(e.target.value))
              }
              min={new Date().getFullYear()}
              className="rounded border border-gray-300 px-3 py-2"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            {l.willStatus}
          </label>
          <select
            value={formData.parentsHaveWill || "not_sure"}
            onChange={(e) =>
              handleChange("parentsHaveWill", e.target.value as any)
            }
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
          >
            <option value="yes">{language === "en" ? "Yes" : "نعم"}</option>
            <option value="no">{language === "en" ? "No" : "لا"}</option>
            <option value="not_sure">
              {language === "en" ? "Not Sure" : "غير متأكد"}
            </option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            {l.financingPref}
          </label>
          <select
            value={formData.financingPreference || "not_sure"}
            onChange={(e) =>
              handleChange("financingPreference", e.target.value as any)
            }
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2"
          >
            <option value="conventional">
              {language === "en" ? "Conventional" : "تقليدي"}
            </option>
            <option value="alternative_asset_based">
              {language === "en"
                ? "Alternative / Asset-Based"
                : "بديل / بناءً على الأصول"}
            </option>
            <option value="not_sure">
              {language === "en" ? "Not Sure Yet" : "غير متأكد حتى الآن"}
            </option>
          </select>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-blue-600 px-4 py-2 text-white font-semibold hover:bg-blue-700 disabled:bg-gray-400"
      >
        {loading ? "Loading..." : l.generatePlan}
      </button>
    </form>
  );
}
