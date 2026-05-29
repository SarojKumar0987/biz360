export function formatDate(
  dateString: string,
  format: string = "DD MMM YYYY"
): string {
  if (!dateString) return "";

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";

  const map: Record<string, string> = {
    YYYY: date.getFullYear().toString(),
    MM: (date.getMonth() + 1).toString().padStart(2, "0"),
    DD: date.getDate().toString().padStart(2, "0"),
    hh: date.getHours().toString().padStart(2, "0"),
    mm: date.getMinutes().toString().padStart(2, "0"),
    ss: date.getSeconds().toString().padStart(2, "0"),
  };

  return format.replace(/YYYY|MM|DD|hh|mm|ss/g, (matched) => map[matched]);
};

//format date example
//formatDate("2017-07-01T00:00:00.000000Z", "DD-MM-YYYY");
// "01-07-2017"

//formatDate("2017-07-01T00:00:00.000000Z", "YYYY/MM/DD");
// "2017/07/01"

//formatDate("2017-07-01T00:00:00.000000Z", "DD/MM/YYYY hh:mm");
// "01/07/2017 00:00"

//formatDate("2017-07-01T00:00:00.000000Z", "hh:mm:ss");
// "00:00:00"