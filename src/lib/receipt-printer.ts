import { formatCurrency, formatDate } from "./format";
import { generateBarcodeSvg } from "./barcode-svg";
import { useLanguageStore } from "@/i18n/language-store";
import { translations, type Language } from "@/i18n/translations";
import {
  PaymentMethodLabels,
  type SaleDto,
  type StoreSettingsDto,
  type TerminalDto,
  type CounterDailySummaryDto,
} from "./types";

interface PrintReceiptOptions {
  settings?: StoreSettingsDto | null;
  terminal?: TerminalDto | null;
  language?: Language;
}

export function printReceipt(sale: SaleDto, options?: PrintReceiptOptions) {
  if (typeof window === "undefined") return;

  const { settings, terminal } = options || {};
  const lang = options?.language || useLanguageStore.getState().language || "en";
  const isSi = lang === "si";

  const paperWidth = terminal?.paperWidth || settings?.defaultPaperWidth || "80mm";
  const is58mm = paperWidth === "58mm";
  const containerWidth = is58mm ? "48mm" : "74mm";
  const fontSize = is58mm ? "11px" : "12px";

  const storeName = settings?.storeName || "සන්ත්‍රිමා ස්ටෝර්ස්";
  const storeAddress = settings?.storeAddress || "";
  const storePhone = settings?.storePhone || "";
  const receiptHeader = settings?.receiptHeader || "";
  const receiptFooter =
    settings?.receiptFooter ||
    (isSi
      ? translations.si.receipt.footer
      : "Thank you for shopping with us! Please come again.");

  const counterName = sale.terminalName || terminal?.name || "";

  const itemsHtml = sale.items
    .map(
      (item) => {
        const displayName = isSi
          ? item.productNameSi?.trim() || item.productName
          : item.productName;
        return `
      <div style="margin-bottom: 4px;">
        <div style="font-weight: 600; word-break: break-word;">${escapeHtml(displayName)}</div>
        <div style="display: flex; justify-content: space-between; font-size: ${is58mm ? "10px" : "11px"}; color: #222;">
          <span>${item.quantity} x ${formatCurrency(item.unitPrice)}${
            item.discountAmount > 0 ? ` (-${formatCurrency(item.discountAmount)})` : ""
          }</span>
          <span style="font-weight: 600;">${formatCurrency(item.lineTotal)}</span>
        </div>
        ${
          item.freeQuantity && item.freeQuantity > 0
            ? `<div style="font-size: ${is58mm ? "10px" : "11px"}; font-weight: 600; color: #15803d; margin-top: 1px;">
                ${isSi ? translations.si.receipt.free : "Free"}: ${item.freeQuantity}x ${escapeHtml(item.promotionName || (isSi ? "විශේෂ දීමනාව" : "Promotion"))}
              </div>`
            : ""
        }
      </div>
    `;
      }
    )
    .join("");

  const paymentsHtml = sale.payments
    .map(
      (p) => `
      <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
        <span>${escapeHtml(
          isSi
            ? (translations.si.paymentMethods as any)[p.method] || PaymentMethodLabels[p.method]
            : PaymentMethodLabels[p.method] || "Payment"
        )}:</span>
        <span style="font-weight: 500;">${formatCurrency(p.amount)}</span>
      </div>
    `,
    )
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Receipt - ${sale.saleNumber}</title>
        <style>
          @page {
            size: auto;
            margin: 0;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            color: #000 !important;
            height: auto !important;
            min-height: auto !important;
            max-height: none !important;
            overflow: visible !important;
          }
          body {
            font-family: 'Noto Sans Sinhala', 'Nirmala UI', 'Courier New', Courier, monospace, sans-serif;
            width: ${containerWidth};
            max-width: ${containerWidth};
            margin: 0 auto;
            padding: 8px 4px 18mm 4px;
            font-size: ${fontSize};
            line-height: 1.35;
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .bold { font-weight: 700; }
          .title { font-size: ${is58mm ? "14px" : "16px"}; font-weight: 700; line-height: 1.2; }
          .subtitle { font-size: 11px; margin-top: 2px; }
          .divider {
            border-bottom: 1px dashed #000;
            margin: 6px 0;
          }
          .double-divider {
            border-bottom: 2px solid #000;
            margin: 6px 0;
          }
          .row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 2px;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            font-size: ${is58mm ? "14px" : "15px"};
            font-weight: 700;
            padding: 4px 0;
          }
          .barcode-mock {
            font-family: 'Courier New', Courier, monospace;
            letter-spacing: 2px;
            font-size: 16px;
            font-weight: 900;
            margin: 6px 0 2px 0;
          }
        </style>
      </head>
      <body>
        <!-- STORE BRANDING -->
        <div class="text-center">
          <div class="title">${escapeHtml(storeName)}</div>
          ${storeAddress ? `<div class="subtitle">${escapeHtml(storeAddress)}</div>` : ""}
          ${storePhone ? `<div class="subtitle">${isSi ? translations.si.receipt.tel : "Tel"}: ${escapeHtml(storePhone)}</div>` : ""}
          ${receiptHeader ? `<div class="subtitle" style="margin-top: 3px; font-style: italic;">${escapeHtml(receiptHeader)}</div>` : ""}
        </div>

        <div class="divider"></div>

        <!-- SALE METADATA -->
        <div class="row">
          <span>${isSi ? translations.si.receipt.receiptNo : "Receipt #"}:</span>
          <span class="bold">${escapeHtml(sale.saleNumber)}</span>
        </div>
        <div class="row">
          <span>${isSi ? translations.si.receipt.date : "Date"}:</span>
          <span>${formatDate(sale.saleDate)}</span>
        </div>
        <div class="row">
          <span>${isSi ? translations.si.receipt.cashier : "Cashier"}:</span>
          <span>${escapeHtml(sale.cashierName)}</span>
        </div>
        ${
          counterName
            ? `
        <div class="row">
          <span>${isSi ? translations.si.receipt.counter : "Counter"}:</span>
          <span>${escapeHtml(counterName)}</span>
        </div>`
            : ""
        }
        ${
          sale.customerName
            ? `
        <div class="row">
          <span>${isSi ? translations.si.receipt.customer : "Customer"}:</span>
          <span class="bold">${escapeHtml(sale.customerName)}</span>
        </div>`
            : ""
        }

        <div class="divider"></div>

        <!-- ITEMS HEADER -->
        <div class="row bold" style="font-size: ${is58mm ? "10px" : "11px"}; text-transform: uppercase;">
          <span>${isSi ? translations.si.receipt.item : "Item"}</span>
          <span>${isSi ? translations.si.common.total : "Total"}</span>
        </div>
        <div class="divider" style="margin: 2px 0 4px 0;"></div>

        <!-- ITEMS LIST -->
        ${itemsHtml}

        <div class="divider"></div>

        <!-- TOTALS & DISCOUNTS -->
        <div class="row">
          <span>${isSi ? translations.si.receipt.subtotal : "Subtotal"}:</span>
          <span>${formatCurrency(sale.subTotal)}</span>
        </div>
        ${
          sale.loyaltyPointsRedeemed > 0
            ? `
        <div class="row">
          <span>${isSi ? translations.si.receipt.pointsRedeemed : "Points Redeemed"} (${sale.loyaltyPointsRedeemed.toFixed(2)} pts):</span>
          <span>-${formatCurrency(sale.loyaltyPointsRedeemed)}</span>
        </div>`
            : ""
        }
        ${
          sale.items
            .filter((i) => (i.freeQuantity ?? 0) > 0)
            .map(
              (i) => `
        <div class="row" style="color: #15803d; font-weight: 600;">
          <span>${i.freeQuantity}x ${escapeHtml(i.promotionName || (isSi ? "වට්ටම" : "Discount"))}:</span>
          <span>${isSi ? translations.si.receipt.free : "Free"}</span>
        </div>`,
            )
            .join("")
        }
        ${
          sale.discountAmount > 0
            ? `
        <div class="row">
          <span>${isSi ? translations.si.receipt.discount : "Discount"}:</span>
          <span>-${formatCurrency(sale.discountAmount)}</span>
        </div>`
            : ""
        }
        ${
          sale.taxAmount > 0
            ? `
        <div class="row">
          <span>${isSi ? translations.si.receipt.tax : "Tax"}:</span>
          <span>${formatCurrency(sale.taxAmount)}</span>
        </div>`
            : ""
        }

        <div class="double-divider"></div>

        <div class="total-row">
          <span>${isSi ? translations.si.receipt.total : "TOTAL"}:</span>
          <span>${formatCurrency(sale.totalAmount)}</span>
        </div>

        <div class="double-divider"></div>

        <!-- PAYMENTS -->
        ${paymentsHtml}
        ${
          sale.changeDue > 0
            ? `
        <div class="row bold">
          <span>${isSi ? translations.si.receipt.change : "Change"}:</span>
          <span>${formatCurrency(sale.changeDue)}</span>
        </div>`
            : ""
        }

        ${
          sale.loyaltyPointsEarned > 0
            ? `
        <div class="divider"></div>
        <div class="row" style="font-size: 11px;">
          <span>${isSi ? translations.si.receipt.pointsEarned : "Royalty Points Earned"}:</span>
          <span class="bold">+${sale.loyaltyPointsEarned.toFixed(2)} pts</span>
        </div>`
            : ""
        }

        <div class="divider"></div>

        <!-- FOOTER & REAL SCANNABLE CODE 128 BARCODE -->
        <div class="text-center" style="margin-top: 6px;">
          ${receiptFooter ? `<div style="font-size: 11px; margin-bottom: 6px;">${escapeHtml(receiptFooter)}</div>` : ""}
          <div style="margin: 6px auto 0 auto; display: flex; justify-content: center;">
            ${generateBarcodeSvg(sale.saleNumber, {
              height: 44,
              barWidth: is58mm ? 1.35 : 1.65,
              showText: true,
              fontSize: 10,
            })}
          </div>
        </div>

        <!-- FEED BUFFER (Ensures bottom of receipt clears physical tear-bar/cutter) -->
        <div style="height: 18mm; width: 100%;" aria-hidden="true"></div>
      </body>
    </html>
  `;

  // Use a hidden iframe for zero-popup-blocker, isolated printing
  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "none";
  iframe.style.opacity = "0";
  iframe.style.pointerEvents = "none";
  document.body.appendChild(iframe);

  const cleanup = () => {
    try {
      if (iframe.parentNode) {
        document.body.removeChild(iframe);
      }
    } catch {
      // ignore
    }
  };

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    // Fallback: popup window if iframe document is not accessible
    const win = window.open("", "_blank", "width=420,height=600");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      win.addEventListener("afterprint", () => {
        setTimeout(() => {
          try { win.close(); } catch {}
        }, 500);
      });
      setTimeout(() => {
        try { win.print(); } catch {}
      }, 300);
      setTimeout(() => {
        try { win.close(); } catch {}
      }, 60000);
    }
    cleanup();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const win = iframe.contentWindow;
  if (win) {
    win.addEventListener("afterprint", () => {
      setTimeout(cleanup, 1000);
    });
  }
  // Safe fallback cleanup (60 seconds) so slow USB/spooler printing is never interrupted
  setTimeout(cleanup, 60000);

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      // ignore
    }
  }, 250);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export interface ReturnSlipItem {
  productName: string;
  productNameSi?: string | null;
  quantity: number;
  unitPrice: number;
  refundAmount: number;
}

export function printReturnSlip(
  sale: SaleDto,
  returnItems: ReturnSlipItem[],
  totalRefund: number,
  refundMethod: import("./types").PaymentMethod,
  reason?: string,
  options?: PrintReceiptOptions
) {
  if (typeof window === "undefined") return;

  const { settings, terminal } = options || {};
  const lang = options?.language || useLanguageStore.getState().language || "en";
  const isSi = lang === "si";
  const receiptTrans = isSi ? translations.si.receipt : translations.en.receipt;

  const paperWidth = terminal?.paperWidth || settings?.defaultPaperWidth || "80mm";
  const is58mm = paperWidth === "58mm";
  const containerWidth = is58mm ? "48mm" : "74mm";
  const fontSize = is58mm ? "11px" : "12px";

  const storeName = settings?.storeName || (isSi ? "සන්ත්‍රිමා ස්ටෝර්ස්" : "Santhrima Stores");
  const storeAddress = settings?.storeAddress || "";
  const storePhone = settings?.storePhone || "";

  const counterName = sale.terminalName || terminal?.name || "";

  const itemsHtml = returnItems
    .map(
      (item) => {
        const displayName = isSi
          ? item.productNameSi?.trim() || item.productName
          : item.productName;
        return `
      <div style="margin-bottom: 4px;">
        <div style="font-weight: 600; word-break: break-word;">${escapeHtml(displayName)}</div>
        <div style="display: flex; justify-content: space-between; font-size: ${is58mm ? "10px" : "11px"}; color: #222;">
          <span>${item.quantity} ${isSi ? "ආපසු" : "returned"} @ ${formatCurrency(item.unitPrice)}</span>
          <span style="font-weight: 600;">-${formatCurrency(item.refundAmount)}</span>
        </div>
      </div>
    `;
      }
    )
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Return Slip - ${sale.saleNumber}</title>
        <style>
          @page { size: auto; margin: 0; }
          * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            color: #000 !important;
            height: auto !important;
          }
          body {
            font-family: 'Noto Sans Sinhala', 'Nirmala UI', 'Courier New', Courier, monospace, sans-serif;
            width: ${containerWidth};
            max-width: ${containerWidth};
            margin: 0 auto;
            padding: 8px 4px 18mm 4px;
            font-size: ${fontSize};
            line-height: 1.35;
          }
          .text-center { text-align: center; }
          .bold { font-weight: 700; }
          .title { font-size: ${is58mm ? "14px" : "16px"}; font-weight: 700; line-height: 1.2; }
          .subtitle { font-size: 11px; margin-top: 2px; }
          .badge {
            display: inline-block;
            border: 1px solid #000;
            padding: 2px 6px;
            font-weight: 700;
            font-size: ${is58mm ? "11px" : "12px"};
            margin-top: 4px;
            text-transform: uppercase;
          }
          .divider { border-bottom: 1px dashed #000; margin: 6px 0; }
          .double-divider { border-bottom: 2px solid #000; margin: 6px 0; }
          .row { display: flex; justify-content: space-between; margin-bottom: 2px; }
          .total-row {
            display: flex;
            justify-content: space-between;
            font-size: ${is58mm ? "13px" : "15px"};
            font-weight: 700;
            padding: 4px 0;
          }
        </style>
      </head>
      <body>
        <!-- STORE BRANDING -->
        <div class="text-center">
          <div class="title">${escapeHtml(storeName)}</div>
          ${storeAddress ? `<div class="subtitle">${escapeHtml(storeAddress)}</div>` : ""}
          ${storePhone ? `<div class="subtitle">${receiptTrans.tel}: ${escapeHtml(storePhone)}</div>` : ""}
          <div style="margin: 6px auto 3px auto; border: 2px solid #000; padding: 4px 6px; font-weight: 800; font-size: ${is58mm ? "12px" : "13px"}; letter-spacing: 0.5px; text-transform: uppercase; width: 95%;">
            ${receiptTrans.returnSlipTitle}
          </div>
          <div style="font-size: 10px; font-weight: 700; text-transform: uppercase; margin-bottom: 2px;">
            ${receiptTrans.returnSlipSubtitle}
          </div>
        </div>

        <div class="divider"></div>

        <!-- SALE & RETURN METADATA -->
        <div class="row">
          <span>${receiptTrans.origReceiptNo}:</span>
          <span class="bold">${escapeHtml(sale.saleNumber)}</span>
        </div>
        <div class="row">
          <span>${receiptTrans.returnDate}:</span>
          <span>${formatDate(new Date().toISOString())}</span>
        </div>
        <div class="row">
          <span>${receiptTrans.cashier}:</span>
          <span>${escapeHtml(sale.cashierName)}</span>
        </div>
        ${counterName ? `<div class="row"><span>${receiptTrans.counter}:</span><span>${escapeHtml(counterName)}</span></div>` : ""}
        ${sale.customerName ? `<div class="row"><span>${receiptTrans.customer}:</span><span class="bold">${escapeHtml(sale.customerName)}</span></div>` : ""}

        <div class="divider"></div>

        <!-- ITEMS HEADER -->
        <div class="row bold" style="font-size: ${is58mm ? "10px" : "11px"}; text-transform: uppercase;">
          <span>${receiptTrans.returnedItems}</span>
          <span>${receiptTrans.refund}</span>
        </div>
        <div class="divider" style="margin: 2px 0 4px 0;"></div>

        <!-- ITEMS LIST -->
        ${itemsHtml}

        <div class="double-divider"></div>

        <div class="total-row">
          <span>${receiptTrans.totalRefund}:</span>
          <span>-${formatCurrency(totalRefund)}</span>
        </div>

        <div class="double-divider"></div>

        <div class="row">
          <span>${receiptTrans.refundMethod}:</span>
          <span class="bold">${escapeHtml(
            isSi
              ? (translations.si.paymentMethods as any)[refundMethod] || PaymentMethodLabels[refundMethod]
              : PaymentMethodLabels[refundMethod] || "Cash"
          )}</span>
        </div>
        ${reason ? `<div class="row"><span>${receiptTrans.reason}:</span><span>${escapeHtml(reason)}</span></div>` : ""}

        <div class="divider" style="margin-top: 12px;"></div>

        <div style="margin-top: 16px; padding-top: 8px; border-top: 1px dotted #000;">
          <div style="font-size: 10px; display: flex; justify-content: space-between;">
            <span>${receiptTrans.customerSignature}</span>
            <span>${receiptTrans.cashierSignature}</span>
          </div>
          <div style="height: 18px;"></div>
        </div>

        <div style="margin: 8px auto 0 auto; display: flex; justify-content: center;">
          ${generateBarcodeSvg(sale.saleNumber, {
            height: 38,
            barWidth: is58mm ? 1.35 : 1.65,
            showText: true,
            fontSize: 10,
          })}
        </div>

        <div class="text-center" style="margin-top: 10px; font-size: 10px; font-weight: 700; text-transform: uppercase;">
          ${isSi ? "*** මෙම පත්‍රිකාව ආපසු ගැනීමේ ලියවිල්ලකි - විකුණුම් බිල්පතක් නොවේ ***" : "*** THIS IS A RETURN SLIP - NOT A SALE RECEIPT ***"}
        </div>
        <div class="text-center" style="margin-top: 2px; font-size: 9px; opacity: 0.8;">
          ${receiptTrans.returnDisclaimer}
        </div>

        <div style="height: 18mm; width: 100%;" aria-hidden="true"></div>
      </body>
    </html>
  `;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "none";
  iframe.style.opacity = "0";
  iframe.style.pointerEvents = "none";
  document.body.appendChild(iframe);

  const cleanup = () => {
    try {
      if (iframe.parentNode) document.body.removeChild(iframe);
    } catch {}
  };

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    const win = window.open("", "_blank", "width=420,height=600");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      win.addEventListener("afterprint", () => {
        setTimeout(() => { try { win.close(); } catch {} }, 500);
      });
      setTimeout(() => { try { win.print(); } catch {} }, 300);
      setTimeout(() => { try { win.close(); } catch {} }, 60000);
    }
    cleanup();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const win = iframe.contentWindow;
  if (win) {
    win.addEventListener("afterprint", () => {
      setTimeout(cleanup, 1000);
    });
  }
  setTimeout(cleanup, 60000);

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {}
  }, 250);
}

export function printRegisterSummaryReport(
  summary: CounterDailySummaryDto,
  options?: PrintReceiptOptions
) {
  if (typeof window === "undefined") return;

  const { settings, terminal } = options || {};
  const lang = options?.language || useLanguageStore.getState().language || "en";
  const isSi = lang === "si";
  const summaryTrans = isSi ? translations.si.counterSummary : translations.en.counterSummary;
  const receiptTrans = isSi ? translations.si.receipt : translations.en.receipt;

  const paperWidth = terminal?.paperWidth || settings?.defaultPaperWidth || "80mm";
  const is58mm = paperWidth === "58mm";
  const containerWidth = is58mm ? "48mm" : "74mm";
  const fontSize = is58mm ? "11px" : "12px";

  const storeName = settings?.storeName || (isSi ? "සන්ත්‍රිමා ස්ටෝර්ස්" : "Santhrima Stores");
  const storeAddress = settings?.storeAddress || "";
  const storePhone = settings?.storePhone || "";

  const paymentMethodsHtml = summary.paymentMethods
    .map(
      (pm) => `
      <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
        <span>${escapeHtml(pm.methodName)} (${pm.transactionCount}):</span>
        <span style="font-weight: 600;">${formatCurrency(pm.totalAmount)}</span>
      </div>
    `
    )
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(summaryTrans.title)} - ${summary.counterName}</title>
        <style>
          @page {
            size: auto;
            margin: 0;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            color: #000 !important;
            height: auto !important;
            min-height: auto !important;
            max-height: none !important;
            overflow: visible !important;
          }
          body {
            font-family: 'Noto Sans Sinhala', 'Nirmala UI', 'Courier New', Courier, monospace, sans-serif;
            width: ${containerWidth};
            max-width: ${containerWidth};
            margin: 0 auto;
            padding: 8px 4px 18mm 4px;
            font-size: ${fontSize};
            line-height: 1.35;
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .bold { font-weight: 700; }
          .title { font-size: ${is58mm ? "13px" : "15px"}; font-weight: 700; line-height: 1.2; }
          .subtitle { font-size: 11px; margin-top: 2px; }
          .report-tag {
            font-size: ${is58mm ? "11px" : "12px"};
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin: 4px 0;
          }
          .divider {
            border-bottom: 1px dashed #000;
            margin: 6px 0;
          }
          .double-divider {
            border-bottom: 2px solid #000;
            margin: 6px 0;
          }
          .row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 2px;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            font-size: ${is58mm ? "13px" : "14px"};
            font-weight: 700;
            padding: 4px 0;
          }
        </style>
      </head>
      <body>
        <div class="text-center">
          <div class="title">${escapeHtml(storeName)}</div>
          ${storeAddress ? `<div class="subtitle">${escapeHtml(storeAddress)}</div>` : ""}
          ${storePhone ? `<div class="subtitle">${receiptTrans.tel}: ${escapeHtml(storePhone)}</div>` : ""}
          <div class="report-tag">${escapeHtml(summaryTrans.title)}</div>
        </div>

        <div class="divider"></div>

        <div class="row">
          <span>${receiptTrans.counter}:</span>
          <span class="bold">${escapeHtml(summary.counterName)} ${summary.terminalCode ? `(${escapeHtml(summary.terminalCode)})` : ""}</span>
        </div>
        <div class="row">
          <span>${receiptTrans.cashier}:</span>
          <span>${escapeHtml(summary.cashierName)}</span>
        </div>
        <div class="row">
          <span>${isSi ? "විවෘත කළේ" : "Opened"}:</span>
          <span>${formatDate(summary.openedAt)}</span>
        </div>
        <div class="row">
          <span>${isSi ? "වැසුවේ" : "Closed"}:</span>
          <span>${formatDate(summary.closedAt)}</span>
        </div>

        <div class="divider"></div>

        <div class="row">
          <span>${summaryTrans.billsCount}:</span>
          <span class="bold">${summary.totalSalesCount}</span>
        </div>
        <div class="row">
          <span>${isSi ? "දළ විකුණුම්" : "Gross Sales"}:</span>
          <span>${formatCurrency(summary.subTotal)}</span>
        </div>
        ${
          summary.totalDiscount > 0
            ? `
        <div class="row">
          <span>${summaryTrans.discountsGiven}:</span>
          <span>-${formatCurrency(summary.totalDiscount)}</span>
        </div>`
            : ""
        }
        ${
          summary.totalTax > 0
            ? `
        <div class="row">
          <span>${isSi ? "බදු එකතුව" : "Total Tax"}:</span>
          <span>${formatCurrency(summary.totalTax)}</span>
        </div>`
            : ""
        }

        <div class="divider"></div>
        <div class="total-row">
          <span>${isSi ? "ශුද්ධ ආදායම" : "NET REVENUE"}:</span>
          <span>${formatCurrency(summary.totalRevenue)}</span>
        </div>
        <div class="divider"></div>

        <div class="bold" style="font-size: 11px; text-transform: uppercase; margin-bottom: 4px;">
          ${isSi ? "ගෙවීම් ක්‍රම අනුව" : "Payments by Method"}:
        </div>
        ${paymentMethodsHtml}

        ${
          summary.promotions && summary.promotions.length > 0
            ? `
        <div class="divider"></div>
        <div class="bold" style="font-size: 11px; text-transform: uppercase; margin-bottom: 4px;">
          ${isSi ? "ලබාදුන් විශේෂ දීමනා" : "Promotions Given"}:
        </div>
        ${summary.promotions
          .map(
            (p) => {
              const cleanPromo = p.replace(/^(\d+)\.0+x/i, "$1x").replace(/^(\d+\.\d*?[1-9])0+x/i, "$1x");
              return `
        <div class="row" style="font-size: ${is58mm ? "10px" : "11px"}; color: #15803d; font-weight: 600;">
          <span>${escapeHtml(cleanPromo)}</span>
        </div>`;
            },
          )
          .join("")}
        `
            : ""
        }

        <div class="double-divider"></div>

        <div class="text-center subtitle" style="margin-top: 6px;">
          ${isSi ? "මුද්‍රිත දිනය" : "Printed"}: ${new Date().toLocaleString()}
        </div>

        <!-- FEED BUFFER (Ensures bottom of report clears physical tear-bar/cutter) -->
        <div style="height: 18mm; width: 100%;" aria-hidden="true"></div>
      </body>
    </html>
  `;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.top = "-9999px";
  iframe.style.left = "-9999px";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "none";
  iframe.style.opacity = "0";
  iframe.style.pointerEvents = "none";
  document.body.appendChild(iframe);

  const cleanup = () => {
    try {
      if (iframe.parentNode) {
        document.body.removeChild(iframe);
      }
    } catch {
      // ignore
    }
  };

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    const win = window.open("", "_blank", "width=400,height=600");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      win.addEventListener("afterprint", () => {
        setTimeout(() => {
          try { win.close(); } catch {}
        }, 500);
      });
      setTimeout(() => {
        try { win.print(); } catch {}
      }, 300);
      setTimeout(() => {
        try { win.close(); } catch {}
      }, 60000);
    }
    cleanup();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const win = iframe.contentWindow;
  if (win) {
    win.addEventListener("afterprint", () => {
      setTimeout(cleanup, 1000);
    });
  }
  setTimeout(cleanup, 60000);

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      // ignore
    }
  }, 250);
}

export interface SalesSummaryReportData {
  reportTitle?: string;
  periodLabel: string;
  dateRangeText?: string;
  totalSales: number;
  grossRevenue: number;
  totalDiscount: number;
  totalTax: number;
  netRevenue: number;
  averageSaleValue?: number;
  darkSalesCount?: number | null;
  darkRevenue?: number | null;
  lightSalesCount?: number | null;
  lightRevenue?: number | null;
  paymentMethods?: { method: string; amount: number; count: number }[];
  cashierSales?: { cashierName: string; totalSales: number; totalRevenue: number }[];
  counterSales?: { counterName: string; totalSales: number; totalRevenue: number }[];
}

export function printSalesSummaryReport(
  summary: SalesSummaryReportData,
  options?: PrintReceiptOptions
) {
  if (typeof window === "undefined") return;

  const { settings, terminal } = options || {};
  const paperWidth = terminal?.paperWidth || settings?.defaultPaperWidth || "80mm";
  const is58mm = paperWidth === "58mm";
  const containerWidth = is58mm ? "48mm" : "74mm";
  const fontSize = is58mm ? "11px" : "12px";

  const storeName = settings?.storeName || "සන්ත්‍රිමා ස්ටෝර්ස්";
  const storeAddress = settings?.storeAddress || "";
  const storePhone = settings?.storePhone || "";

  const paymentMethodsHtml = (summary.paymentMethods || [])
    .map(
      (pm) => `
      <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
        <span>${escapeHtml(pm.method)} (${pm.count}):</span>
        <span style="font-weight: 600;">${formatCurrency(pm.amount)}</span>
      </div>
    `
    )
    .join("");

  const cashiersHtml = (summary.cashierSales || [])
    .map(
      (c) => `
      <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
        <span>${escapeHtml(c.cashierName)} (${c.totalSales}):</span>
        <span style="font-weight: 600;">${formatCurrency(c.totalRevenue)}</span>
      </div>
    `
    )
    .join("");

  const dbBreakdownHtml =
    summary.darkSalesCount != null || summary.lightSalesCount != null
      ? `
      <div class="divider"></div>
      <div class="bold" style="font-size: 11px; text-transform: uppercase; margin-bottom: 4px;">
        Database Breakdown:
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
        <span>Normal DB (${summary.lightSalesCount ?? 0}):</span>
        <span style="font-weight: 600;">${formatCurrency(summary.lightRevenue ?? 0)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
        <span>Admin DB (${summary.darkSalesCount ?? 0}):</span>
        <span style="font-weight: 600;">${formatCurrency(summary.darkRevenue ?? 0)}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
        <span>combined sales records:</span>
        <span style="font-weight: 600;">${summary.totalSales}</span>
      </div>
    `
      : "";

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(summary.reportTitle || "Sales Summary")}</title>
        <style>
          @page {
            size: auto;
            margin: 0;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
            page-break-inside: avoid;
            break-inside: avoid;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            color: #000 !important;
            height: auto !important;
            min-height: auto !important;
            max-height: none !important;
            overflow: visible !important;
          }
          body {
            font-family: 'Noto Sans Sinhala', 'Nirmala UI', 'Courier New', Courier, monospace, sans-serif;
            width: ${containerWidth};
            max-width: ${containerWidth};
            margin: 0 auto;
            padding: 8px 4px 18mm 4px;
            font-size: ${fontSize};
            line-height: 1.35;
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .bold { font-weight: 700; }
          .title { font-size: ${is58mm ? "13px" : "15px"}; font-weight: 700; line-height: 1.2; }
          .subtitle { font-size: 11px; margin-top: 2px; }
          .report-tag {
            font-size: ${is58mm ? "11px" : "12px"};
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin: 4px 0;
          }
          .divider {
            border-bottom: 1px dashed #000;
            margin: 6px 0;
          }
          .double-divider {
            border-bottom: 2px solid #000;
            margin: 6px 0;
          }
          .row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 2px;
          }
          .total-row {
            display: flex;
            justify-content: space-between;
            font-size: ${is58mm ? "13px" : "14px"};
            font-weight: 700;
            padding: 4px 0;
          }
        </style>
      </head>
      <body>
        <div class="text-center">
          <div class="title">${escapeHtml(storeName)}</div>
          ${storeAddress ? `<div class="subtitle">${escapeHtml(storeAddress)}</div>` : ""}
          ${storePhone ? `<div class="subtitle">Tel: ${escapeHtml(storePhone)}</div>` : ""}
          <div class="report-tag">${escapeHtml(summary.reportTitle || "Consolidated Sales Summary")}</div>
        </div>

        <div class="divider"></div>

        <div class="row">
          <span>Period:</span>
          <span class="bold">${escapeHtml(summary.periodLabel)}</span>
        </div>
        ${
          summary.dateRangeText
            ? `
        <div class="row">
          <span>Date Range:</span>
          <span>${escapeHtml(summary.dateRangeText)}</span>
        </div>`
            : ""
        }

        <div class="divider"></div>

        <div class="row">
          <span>Total Bills:</span>
          <span class="bold">${summary.totalSales}</span>
        </div>
        <div class="row">
          <span>Gross Sales:</span>
          <span>${formatCurrency(summary.grossRevenue)}</span>
        </div>
        ${
          summary.totalDiscount > 0
            ? `
        <div class="row">
          <span>Total Discount:</span>
          <span>-${formatCurrency(summary.totalDiscount)}</span>
        </div>`
            : ""
        }
        ${
          summary.totalTax > 0
            ? `
        <div class="row">
          <span>Total Tax:</span>
          <span>${formatCurrency(summary.totalTax)}</span>
        </div>`
            : ""
        }

        <div class="divider"></div>
        <div class="total-row">
          <span>NET REVENUE:</span>
          <span>${formatCurrency(summary.netRevenue)}</span>
        </div>
        <div class="divider"></div>

        ${
          summary.averageSaleValue
            ? `
        <div class="row">
          <span>Avg. Sale Value:</span>
          <span>${formatCurrency(summary.averageSaleValue)}</span>
        </div>`
            : ""
        }

        ${dbBreakdownHtml}

        ${
          paymentMethodsHtml
            ? `
        <div class="divider"></div>
        <div class="bold" style="font-size: 11px; text-transform: uppercase; margin-bottom: 4px;">
          Payments by Method:
        </div>
        ${paymentMethodsHtml}
        `
            : ""
        }

        ${
          cashiersHtml
            ? `
        <div class="divider"></div>
        <div class="bold" style="font-size: 11px; text-transform: uppercase; margin-bottom: 4px;">
          Sales by Cashier:
        </div>
        ${cashiersHtml}
        `
            : ""
        }

        <div class="double-divider"></div>

        <div class="text-center subtitle" style="margin-top: 6px;">
          Printed: ${new Date().toLocaleString()}
        </div>

        <!-- FEED BUFFER -->
        <div style="height: 18mm; width: 100%;" aria-hidden="true"></div>
      </body>
    </html>
  `;

  const iframe = document.createElement("iframe");
  iframe.style.position = "fixed";
  iframe.style.top = "-9999px";
  iframe.style.left = "-9999px";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "none";
  iframe.style.opacity = "0";
  iframe.style.pointerEvents = "none";
  document.body.appendChild(iframe);

  const cleanup = () => {
    try {
      if (iframe.parentNode) {
        document.body.removeChild(iframe);
      }
    } catch {}
  };

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    const win = window.open("", "_blank", "width=400,height=600");
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      win.addEventListener("afterprint", () => {
        setTimeout(() => {
          try { win.close(); } catch {}
        }, 500);
      });
      setTimeout(() => {
        try { win.print(); } catch {}
      }, 300);
      setTimeout(() => {
        try { win.close(); } catch {}
      }, 60000);
    }
    cleanup();
    return;
  }

  doc.open();
  doc.write(html);
  doc.close();

  const win = iframe.contentWindow;
  if (win) {
    win.addEventListener("afterprint", () => {
      setTimeout(cleanup, 1000);
    });
  }
  setTimeout(cleanup, 60000);

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {}
  }, 250);
}
