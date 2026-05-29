import logo from "@/assets/logo/bizhubindia_logo.png";
import { formatDateAndTime } from "@/utility/commonMethod";
import { Asset } from "expo-asset";

import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import { Platform } from "react-native";

const formatCurrency = (value: any) =>
  `&#8377; ${Number(value || 0).toFixed(2)}`;

export const generateReceiptPdf = async (receipt: any) => {
  let base64Logo = "";

  // convert logo to base64
  const asset = Asset.fromModule(logo);
  await asset.downloadAsync();

  const response = await fetch(asset.localUri || asset.uri);
  const blob = await response.blob();

  base64Logo = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();

    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;

    reader.readAsDataURL(blob);
  });

  // ================= HTML =================

  const html = `

<html>

<head>

<meta charset="UTF-8" />

<style>

body{
font-family: Arial;
padding:20px;
font-size:12px;
}

.header{
text-align:center;
border-bottom:1px solid #ccc;
padding-bottom:10px;
margin-bottom:20px;
}

.logo{
width:80px;
}

.title{
font-size:18px;
font-weight:bold;
margin-top:5px;
}

.section{
margin-top:20px;
}

.row{
display:flex;
justify-content:space-between;
margin-top:10px;
}

.label{
font-weight:bold;
}

.box{
border:1px solid #ccc;
padding:10px;
margin-top:10px;
}

</style>

</head>


<body>

<div class="header">

<img src="${base64Logo}" class="logo"/>

<div class="title">
Payment Receipt / Acknowledgement
</div>

</div>


<div class="box">

<div class="row">

<div>

<div>
<span class="label">Receipt No :</span>
${receipt.receipt_number}
</div>

<div>
<span class="label">Receipt Date :</span>
${formatDateAndTime(receipt.receipt_date)}
</div>

</div>


<div>

<div>
<span class="label">Invoice No :</span>
${receipt.invoice_number}
</div>

</div>

</div>

</div>



<div class="section box">

<div class="label">Seller Details</div>

<div>${receipt.seller_name}</div>

<div>GSTIN : ${receipt.seller_gstin}</div>

<div>${receipt.seller_address}</div>

</div>



<div class="section box">

<div class="label">Buyer Details</div>

<div>${receipt.buyer_name}</div>

<div>GSTIN : ${receipt.buyer_gstin}</div>

<div>${receipt.buyer_address}</div>

</div>



<div class="section box">

<div class="label">Payment Details</div>

<div>

Amount : ${formatCurrency(receipt.payment_amount)}

</div>

<div>

Payment Date :
${formatDateAndTime(receipt.payment_date)}

</div>

<div>

Payment Mode :
${receipt.payment_mode}

</div>

<div>

Reference :
${receipt.transaction_reference}

</div>

</div>


<div class="section">

<b>

This is an acknowledgement of payment received.

</b>

</div>


<div class="section">

Authorized Signatory

</div>


</body>

</html>

`;

  // ================= PRINT =================

  if (Platform.OS === "web") {
    const blob = new Blob([html], { type: "text/html" });

    const url = URL.createObjectURL(blob);

    const newWindow = window.open(url, "_blank");

    newWindow?.print();

    return;
  }

  const { uri } = await Print.printToFileAsync({ html });

  await Sharing.shareAsync(uri);
};

//use//

// generateReceiptPdf({

// receipt_number: "RCPT00001",

// receipt_date: new Date(),

// invoice_number: "INV0001",

// seller_name: "Biz360 Pvt Ltd",

// seller_gstin: "22AAAAA0000A1Z5",

// seller_address: "Delhi",

// buyer_name: "ABC Pvt Ltd",

// buyer_gstin: "33BBBBB0000B1Z5",

// buyer_address: "Mumbai",

// payment_amount: 5000,

// payment_date: new Date(),

// payment_mode: "UPI",

// transaction_reference: "TXN123",

// });
