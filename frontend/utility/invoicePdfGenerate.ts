import { calculateRowAmounts } from "@/app/dashboard/add-item-invoice/services/calculateRowAmounts";
import { numberToWords } from "@/app/dashboard/sales-invoices/salesInvoicesServices/numberToWords";
import logo from "@/assets/logo/bizhubindia_logo.png";
import {
    formatDateAndTime,
    getStateFromGSTINStorage,
} from "@/utility/commonMethod";
import { Asset } from "expo-asset";

import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import { Platform } from "react-native";

const formatCurrency = (value: any) =>
    `&#8377; ${Number(value || 0).toFixed(2)}`;

export const invoicePdfGenerate = async (
    invoice: any,
    showAlert?: any,
    type: "invoice" | "quotation" | "purchase_order" | "proforma" = "invoice"
) => {
    let signUrl = "";

    let base64Logo: string = "";
    const stateValue = await getStateFromGSTINStorage(
        invoice.seller_info?.gstin || "",
        "stateName",
    );
    const stateCode = await getStateFromGSTINStorage(
        invoice.seller_info?.gstin || "",
        "code",
    );
console.log("eeeeeeeesssss: ", invoice);
    const asset = Asset.fromModule(logo);
    // await asset.downloadAsync();

    // const response = await fetch(asset.localUri || asset.uri);
    // const blob = await response.blob();

    // base64Logo = await new Promise<string>((resolve, reject) => {
    //   const reader = new FileReader();

    //   reader.onloadend = () => {
    //     if (typeof reader.result === "string") {
    //       resolve(reader.result);
    //     } else {
    //       reject("Logo conversion failed");
    //     }
    //   };

    //   reader.onerror = reject;
    //   reader.readAsDataURL(blob);
    // });

    const bank =
        typeof invoice.bank_details === "string"
            ? JSON.parse(invoice.bank_details)
            : invoice.bank_details || {};

    const sellerInfo =
        typeof invoice.seller_info === "string"
            ? JSON.parse(invoice.seller_info)
            : invoice.seller_info || {};

    try {
        signUrl = await convertImageToBase64(
            invoice.authorised_sign_details?.signatory_sign,
        );
    } catch (error: any) {
        showAlert({
            type: "error",
            message: `Failed to load signature image`,
        });
        console.error("Signature image error:", error.message);
    }

    // ================= ITEMS TABLE =================
    const itemsRows = invoice.items
        .map((item: any, index: number) => {
            const qty = Number(item.quantity);
            const rate = Number(item.unit_price);
            const amount = qty * rate;

            const taxable = Number(item.total_amount) - Number(item.igst_amount || 0);

            const { discountText, taxRateText, discountAmount, taxAmount } =
                calculateRowAmounts(item);

            return `
      <tr>
        <td>${index + 1}</td>
        <td>${item.inventory?.item_name || ""} / ${item.inventory?.sku_item || ""}</td>
        <td>${item.inventory?.hsn_code || "-"}</td>
        <td>${qty}</td>
        <td>${formatCurrency(rate)}</td>
        <td>${formatCurrency(discountAmount)}</td>
        
         <td>${taxRateText}</td>
          <td>${formatCurrency(taxAmount)}</td>
        <td>${formatCurrency(item.total_amount)}</td>
      </tr>
    `;
        })
        .join("");

  // pdf configuration based on type
    const pdfConfig = {
        invoice: {
            title: "Sales Invoice",
            numberLabel: "Invoice No.",
            dateLabel: "Invoice Date",
            fileName: `invoice-${invoice.invoice_number}.pdf`,
        },

        quotation: {
            title: "Quotation",
            numberLabel: "Quotation No.",
            dateLabel: "Quotation Date",
            fileName: `quotation-${invoice.quotation_number || invoice.invoice_number}.pdf`,
        },

        purchase_order: {
            title: "Purchase Order",
            numberLabel: "PO No.",
            dateLabel: "PO Date",
            fileName: `purchase-order-${invoice.purchase_order_number || invoice.invoice_number}.pdf`,
        },

        proforma: {
            title: "Proforma Invoice",
            numberLabel: "Proforma No.",
            dateLabel: "Date",
            fileName: `proforma-${invoice.invoice_number}.pdf`,
        },
    };

    const currentPdf = pdfConfig[type] || pdfConfig.invoice;

    // ================= HTML =================
    const html = `
<html>
<head>
<meta charset="UTF-8" />

<style>

body{
font-family: Arial;
font-size:11px;
padding:20px;
}


.title{
text-align:center;
font-size:16px;
font-weight:bold;
margin-bottom:10px;
}

table{
width:100%;
border-collapse:collapse;
}

td,th{
border:1px solid #000;
padding:6px;
vertical-align:top;
}

th{
background:#f5f5f5;
text-align:center;
}

.right{
text-align:right;
border:none;
}

.summary-row td{
border-left:none;
border-right:none;
border-top:none;
}

.summary-label{
text-align:right;
border-left:none;
border-right:none;
}

.summary-value{
text-align:right;
border-left:none;
border-right:none;
}

.logo{
width:80px;
margin-bottom:5px;
}

.signImg{
height:70px;
}

</style>

</head>

<body>

<div class="title">${currentPdf.title}</div>

<table>

<tr>

<!-- LEFT SELLER -->
<td width="50%">


<b>${sellerInfo?.name || "-"}</b><br/>

${sellerInfo?.address || {}}

<br/>

<b>GSTIN:</b> ${invoice.seller_info?.gstin || "-"}<br/>

State Name : ${invoice?.place_of_supply || "-"}, Code : ${stateCode || "-"}<br/>

Phone : ${invoice.seller_info?.business_contact || "-"}<br/>

E-Mail : ${sellerInfo?.email || "-"}

</td>


<!-- RIGHT INVOICE INFO -->
<td width="50%">

<table width="100%">

<tr>
<td><b>${currentPdf.numberLabel}</b><br>${invoice.invoice_number}</td>
<td><b>${currentPdf.dateLabel}</b><br>${formatDateAndTime(invoice.invoice_date)}</td>
</tr>

<tr>
<td><b>Due Date:</b><br>${formatDateAndTime(invoice.due_date)}</td>
<td><b>Mode/Terms of Payment</b><br>Credit - </td>
</tr>

<tr>
<td><b>Reference No. & Date.</b><br>${invoice.program_reference_no || "-"}</td>
<td><b>Other References</b><br>-</td>
</tr>

<tr>
<td><b>Buyer's Order No.</b><br>-</td>
<td><b>Dated</b><br>${formatDateAndTime(invoice.invoice_date)}</td>
</tr>

</table>

</td>

</tr>


<tr>

<!-- LEFT CONSIGNEE + BUYER -->
<td>

<b>Consignee (Ship to)</b><br/>

${invoice.buyer_info?.customer_name}<br/>

${[
            invoice?.buyer_info?.address?.address_line_1,
            invoice?.buyer_info?.address?.address_line_2,
            invoice?.buyer_info?.address?.city,
            invoice?.buyer_info?.address?.state,
            invoice?.buyer_info?.address?.pincode,
        ]
            .filter(Boolean)
            .join(", ")}

<br/>

Phone : ${invoice.buyer_info?.phone}<br/>

GSTIN : ${invoice.buyer_info?.gstin}
</td>
<!-- RIGHT DISPATCH + TERMS -->
<td>
<b>Dispatch Doc/Motor Vehicle No.</b><br>BR3G/2135<br/>
<b>Delivery Note Date</b><br>
</td>
</tr>
<tr>
<td>
<b>Buyer (Bill to)</b><br/>

${invoice.buyer_info?.customer_name}<br/>

${[
            invoice?.buyer_info?.address?.address_line_1,
            invoice?.buyer_info?.address?.address_line_2,
            invoice?.buyer_info?.address?.city,
            invoice?.buyer_info?.address?.state,
            invoice?.buyer_info?.address?.pincode,
        ]
            .filter(Boolean)
            .join(", ")}

<br/>

Phone : ${invoice.buyer_info?.phone}<br/>

GSTIN : ${invoice.buyer_info?.gstin}

</td>


<!-- RIGHT DISPATCH + TERMS -->
<td>
<b>Terms of Delivery:</b>
<p>${invoice.quotation_meta_data?.terms_conditions || ""} </p>

</td>

</tr>

</table>


<br>


<table>

<tr>
<th>S No.</th>
<th>Description of Goods</th>
<th>HSN/SAC</th>
<th>Quantity</th>
<th>Rate</th>
<th>Discount</th>
<th>Tax</th>
<th>Tax Value</th>
<th>Amount</th>
</tr>

${itemsRows}

<tr>
<td colspan="9" style="border-top:none;border-bottom:none;border-left:1px solid #000;border-right:1px solid #000;padding:0">

<table style="width:40%; margin-left:auto; border-collapse:collapse">

<tr>
<td style="border:none;text-align:right;padding:4px">Sub Total</td>
<td style="border:none;text-align:right;padding:4px">${formatCurrency(invoice.subtotal)}</td>
</tr>

<tr>
<td style="border:none;text-align:right;padding:4px">Total Discount</td>
<td style="border:none;text-align:right;padding:4px">${formatCurrency(invoice.total_discount)}</td>
</tr>

<tr>
<td style="border:none;text-align:right;padding:4px">Total Taxable Amount</td>
<td style="border:none;text-align:right;padding:4px">${formatCurrency(invoice.subtotal - invoice.total_discount)}</td>
</tr>

<tr>
<td style="border:none;text-align:right;padding:4px">Total Tax</td>
<td style="border:none;text-align:right;padding:4px">${formatCurrency(invoice.tax_amount)}</td>
</tr>

<tr>
<td style="border-top:2px solid #000;text-align:right;padding:6px"><b>Total Payable</b></td>
<td style="border-top:2px solid #000;text-align:right;padding:6px"><b>${formatCurrency(invoice.total_amount)}</b></td>
</tr>

</table>

</td>
</tr>
<tr>

<td colspan="9">

<b>Amount Chargeable (in words) : </b><br/>
${numberToWords(Number(invoice.total_amount))}

</td>

</tr>
<tr>

<td colspan="5">

<b>Company's Bank Details</b><br/>

Bank Name : ${bank.bank_name || ""}<br/>

A/c No : ${bank.account_number || ""}<br/>

IFSC Code : ${bank.ifsc || ""}

</td>

<td colspan="4" style="text-align:center">

For ${invoice.authorised_sign_details?.signatory_name || "-"}

<br><br>

${signUrl ? `<img src="${signUrl}" class="signImg"/>` : ""}

<br>


</td>

</tr>

</table>




</body>
</html>
`;

    // if (Platform.OS === "web") {
    //   const blob = new Blob([html], { type: "text/html" });
    //   const url = URL.createObjectURL(blob);
    //   const newWindow = window.open(url, "_blank");
    //   newWindow?.print();
    //   return;
    // }
    if (Platform.OS === "web") {
        const html2pdf = require("html2pdf.js");

        const container = document.createElement("div");
        container.innerHTML = html;

        document.body.appendChild(container);

        html2pdf()
            .set({
                filename: currentPdf.fileName,
                margin: 10,
                html2canvas: { scale: 3, useCORS: true },
                jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
            })
            .from(container)
            .save()
            .then(() => {
                document.body.removeChild(container);
            });

        return;
    }

    const { uri } = await Print.printToFileAsync({ html });
    await Sharing.shareAsync(uri);
};

const convertImageToBase64 = (url: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        if (!url) {
            reject(new Error("Image URL is missing."));
            return;
        }

        const img = new Image();
        img.crossOrigin = "anonymous";

        img.onload = () => {
            try {
                const canvas = document.createElement("canvas");
                canvas.width = img.width;
                canvas.height = img.height;

                const ctx = canvas.getContext("2d");
                if (!ctx) {
                    reject(new Error("Canvas context not available."));
                    return;
                }

                ctx.drawImage(img, 0, 0);
                const dataURL = canvas.toDataURL("image/png");
                resolve(dataURL);
            } catch (err) {
                reject(new Error("Failed to convert image to Base64."));
            }
        };

        img.onerror = () => {
            reject(
                new Error(
                    `Failed to load image. Possible CORS issue or invalid URL: ${url}`,
                ),
            );
        };

        img.src = url;
    });
};
// <img src="${base64Logo}" class="logo"/>
