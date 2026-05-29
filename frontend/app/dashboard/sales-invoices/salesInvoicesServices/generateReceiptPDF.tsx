import logo from "@/assets/logo/bizhubindia_logo.png";
import { formatDateAndTime } from "@/utility/commonMethod";
import { Asset } from "expo-asset";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";

const formatCurrency = (val: any) => `&#8377; ${Number(val || 0).toFixed(2)}`;

export const generateReceiptPdf = async (
  invoiceData: any,
  row: any,
  paymentsHistoryData: any,
) => {
  let base64Logo = "";

  const asset = Asset.fromModule(logo);
  await asset.downloadAsync();

  const response = await fetch(asset.localUri || asset.uri);
  const blob = await response.blob();

  base64Logo = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject("Logo conversion failed");
    reader.readAsDataURL(blob);
  });

  // ================= DATA =================

  const payment = paymentsHistoryData.find(
    (p: any) => p.payment_id === row.payment_id,
  );

  const previousPaid = Number(payment?.totalPreviousPayments || 0);
  const currentPaid = Number(row.receipt_amount || 0);

  const totalAmount = Number(invoiceData.total_amount || 0);

  const remainingDue = totalAmount - (previousPaid + currentPaid);

  const seller = invoiceData.seller_info;
  const buyer = invoiceData.buyer_info;
  const signatureUrl = invoiceData?.invoice_meta_data?.signatory_sign || "";

  // ================= HTML =================

  const html = `
<html>
<head>
<meta charset="UTF-8"/>
<style>

body{
font-family:Arial;
margin:0;
padding:0;
background:#f4f4f4;
}

.container{
width:650px;
margin:auto;
background:#fff;
padding:20px;
}

.header{
background:linear-gradient(
120deg,
#1f4e79 0%,
#1f4e79 40%,
#eaeaea 40%,
#eaeaea 100%
);
padding:10px;
-webkit-print-color-adjust:exact;
print-color-adjust:exact;
}

.logo{
height:45px;
float:right;
}

.title{
width:100%; display:flex; justify-content:center;
text-align:center;
font-size:20px;
font-weight:bold;
margin:20px 0;
}

.row{
display:flex;
justify-content:space-between;
font-size:11px;
margin-bottom:10px;
}

.box{
width:48%;
}

.section{
font-size:11px;
margin-top:15px;
}

.summary{
margin-top:20px;
font-size:12px;
}

.summaryRow{
display:flex;
justify-content:space-between;
padding:6px 0;
border-bottom:1px solid #eee;
}

.total{
font-weight:bold;
font-size:14px;
}

.signature{
margin-top:40px;
font-size:11px;
}

</style>
</head>

<body>

<div class="container">

<div  style="width:100%; display:flex; justify-content:center; margin-bottom:20px">
<img src="${base64Logo}" class="logo"/>
</div>

<div class="title">
Payment Receipt
</div>

<div class="row">
<div class="box">
<b>Receipt No :</b> ${row.receipt_number}<br/>
<b>Receipt Date :</b> ${formatDateAndTime(row.receipt_date)}

</div>

<div class="box" style="text-align:right">
<b>Invoice No :</b> ${invoiceData.invoice_number}<br/>
<b>Invoice Date :</b> ${formatDateAndTime(invoiceData.invoice_date)}<br/>
<b>Due Date :</b> ${formatDateAndTime(invoiceData.due_date)}
</div>
</div>

<div class="row">

<div class="box">
<b>Bill TO</b><br/>
${buyer.customer_name}<br/>
GSTIN: ${buyer.gstin}<br/>
Email: ${buyer.email}<br/>
Phone: ${buyer.phone}

</div>

<div class="box" style="text-align:right">
<b>Supplier</b><br/>
${seller.business_name}<br/>
GSTIN: ${seller.gstin}<br/>
Email: ${seller.contact?.email}<br/>
Phone: ${seller.contact?.phone}
</div>

</div>

<div style="margin-top:20px; font-size:12px;">
<span>Payment Mode : </span>
<span>${payment?.payment_mode || "-"}/ Bank Transfer</span>
</div>

<div class="summary">
<div class="summaryRow">
<span>Transaction Ref</span>
<span>${payment?.transaction_reference || "-"}</span>
</div>

<div class="summaryRow">
<span>Total Invoice Amount</span>
<span>${formatCurrency(totalAmount)}</span>
</div>

<div class="summaryRow">
<span>Previous Paid Amount</span>
<span>${formatCurrency(previousPaid)}</span>
</div>

<div class="summaryRow">
<span>Current Paid Amount</span>
<span>${formatCurrency(currentPaid)}</span>
</div>

<div class="summaryRow total">
<span>Remaining Due</span>
<span>${formatCurrency(remainingDue)}</span>
</div>





</div>

<div class="signature">

<div style="margin-bottom:10px;">
<b>Authorized Signatory</b>
</div>

${
  signatureUrl
    ? `<img src="${signatureUrl}" style="height:60px;margin-bottom:5px;" />`
    : ""
}

<div>
${invoiceData.authorised_sign_details || ""}
</div>

</div>

</div>

</body>
</html>
`;

  // ================= WEB =================

  // if (Platform.OS === "web") {
  //   const blob = new Blob([html], { type: "text/html" });
  //   const url = URL.createObjectURL(blob);
  //   const win = window.open(url, "_blank");
  //   win?.print();
  //   return;
  // }

  if (Platform.OS === "web") {
    const html2pdf = require("html2pdf.js");

    const container = document.createElement("div");
    container.innerHTML = html;

    document.body.appendChild(container);

    html2pdf()
      .set({
        filename: `Receipt-${row.receipt_number}.pdf`,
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

  // ================= MOBILE =================

  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri);
};
