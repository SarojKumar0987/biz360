export const numberToWords = (num: number) => {
  const a = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];

  const b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const numToWords = (n: number): string => {
    if (n < 20) return a[n];
    if (n < 100) return b[Math.floor(n / 10)] + (n % 10 ? " " + a[n % 10] : "");
    if (n < 1000)
      return (
        a[Math.floor(n / 100)] +
        " Hundred " +
        (n % 100 ? numToWords(n % 100) : "")
      );

    if (n < 100000)
      return (
        numToWords(Math.floor(n / 1000)) +
        " Thousand " +
        (n % 1000 ? numToWords(n % 1000) : "")
      );

    if (n < 10000000)
      return (
        numToWords(Math.floor(n / 100000)) +
        " Lakh " +
        (n % 100000 ? numToWords(n % 100000) : "")
      );

    return (
      numToWords(Math.floor(n / 10000000)) +
      " Crore " +
      (n % 10000000 ? numToWords(n % 10000000) : "")
    );
  };

  const rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);

  let words = numToWords(rupees) + " Rupees";

  if (paise) {
    words += " and " + numToWords(paise) + " Paise";
  }

  return words + " Only";
};
