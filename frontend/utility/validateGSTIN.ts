export const validateGSTIN = (gst: string) => {
  gst = gst.toUpperCase();

  // 1. LENGTH CHECK
  if (gst.length !== 15) {
    return { valid: false, error: "GSTIN must be 15 characters long." };
  }

  // 2. STATE CODE (01–37)
  const stateCode = parseInt(gst.substring(0, 2));
  if (stateCode < 1 || stateCode > 37) {
    return { valid: false, error: "Invalid state code in GSTIN." };
  }

  // 3. PAN STRUCTURE
  const pan = gst.substring(2, 12);
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  if (!panRegex.test(pan)) {
    return { valid: false, error: "Invalid PAN structure inside GSTIN." };
  }

  // 4. ENTITY CODE (13th char)
  if (!/[0-9A-Z]/.test(gst[12])) {
    return { valid: false, error: "Invalid entity code in GSTIN." };
  }

  // 5. 14th CHARACTER — MUST BE 'Z'
  if (gst[13] !== "Z") {
    return {
      valid: false,
      error: "14th character must be 'Z' for regular taxpayers.",
    };
  }

  // 6. CHECKSUM VALIDATION (Official mod-36)
  const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const factor = [1, 2];
  let sum = 0;

  for (let i = 0; i < 14; i++) {
    const codePoint = chars.indexOf(gst[i]);
    const product = codePoint * factor[i % 2];

    sum += Math.floor(product / 36) + (product % 36);
  }

  const checkCodeIndex = (36 - (sum % 36)) % 36;
  const correctCheckDigit = chars[checkCodeIndex];

  if (correctCheckDigit !== gst[14]) {
    return { valid: false, error: "Invalid GSTIN checksum." };
  }

  return { valid: true, error: "" };
};
