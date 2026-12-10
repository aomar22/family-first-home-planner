"use client";

import { CalculatedValues } from "@/src/types";

interface NumbersPanelProps {
  calculated: CalculatedValues;
  language: "en" | "ar";
}

export default function NumbersPanel({ calculated, language }: NumbersPanelProps) {
  const labels = {
    en: {
      fundsAvailable: "Total Funds Available",
      ltt: "Land Transfer Tax",
      ontarioLTT: "Ontario LTT",
      torontoMLTT: "Toronto MLTT",
      refunds: "First-Time Buyer Refunds",
      lttAfterRefund: "LTT After Refund",
      closingCosts: "Estimated Closing Costs",
      downPayment: "Down Payment Available",
      monthsToTarget: "Months to Target Date",
    },
    ar: {
      fundsAvailable: "إجمالي الأموال المتاحة",
      ltt: "ضريبة نقل الأراضي",
      ontarioLTT: "ضريبة أونتاريو LTT",
      torontoMLTT: "ضريبة تورنتو MLTT",
      refunds: "استرجاعات مشتري لأول مرة",
      lttAfterRefund: "LTT بعد الاسترجاع",
      closingCosts: "تكاليف الإغلاق المقدرة",
      downPayment: "الدفعة الأولى المتاحة",
      monthsToTarget: "الأشهر حتى التاريخ المستهدف",
    },
  };

  const l = labels[language];
  const fmt = (n: number) => `$${n.toLocaleString(language === "ar" ? "ar" : "en", { maximumFractionDigits: 0 })}`;

  const sections = [
    {
      title: l.fundsAvailable,
      items: [
        { label: "FHSA Projection", value: calculated.fhsaProjection },
        { label: "HBP Available", value: calculated.hbpAvailable },
        { label: "Total", value: calculated.fundsAvailable, highlight: true },
      ],
    },
    {
      title: l.ltt,
      items: [
        { label: l.ontarioLTT, value: calculated.ontarioLTT },
        { label: l.torontoMLTT, value: calculated.torontoMLTT },
        { label: "Total", value: calculated.totalLTT },
      ],
    },
    {
      title: l.refunds,
      items: [
        { label: "Ontario", value: calculated.firstTimeRefundOntario },
        { label: "Toronto", value: calculated.firstTimeRefundToronto },
        { label: "Total", value: calculated.totalFirstTimeRefund, highlight: true },
      ],
    },
    {
      title: l.closingCosts,
      items: [
        { label: "LTT After Refund", value: calculated.lttAfterRefund },
        { label: "Legal Fees", value: 2000 },
        { label: "Home Inspection", value: 500 },
        { label: "Other", value: 1500 },
        { label: "Total", value: calculated.closingCosts, highlight: true },
      ],
    },
    {
      title: l.downPayment,
      items: [
        { label: "Available for Down Payment", value: calculated.downPaymentFundsAvailable, highlight: true },
      ],
    },
  ];

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <h2 className="mb-6 text-lg font-semibold text-gray-900">
        {language === "en" ? "Calculated Values" : "القيم المحسوبة"}
      </h2>

      <div className="space-y-6">
        {sections.map((section, idx) => (
          <div key={idx} className="border-t pt-4 first:border-t-0 first:pt-0">
            <h3 className="mb-3 text-sm font-semibold text-gray-700">{section.title}</h3>
            <div className="space-y-2">
              {section.items.map((item, itemIdx) => (
                <div
                  key={itemIdx}
                  className={`flex justify-between text-sm ${
                    item.highlight
                      ? "font-semibold text-blue-900 bg-blue-50 px-2 py-1 rounded"
                      : "text-gray-600"
                  }`}
                >
                  <span>{item.label}</span>
                  <span>{fmt(item.value)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="border-t pt-4">
          <div className="flex justify-between text-sm text-gray-600">
            <span>{l.monthsToTarget}</span>
            <span className="font-semibold text-gray-900">
              {calculated.monthsToTarget}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
