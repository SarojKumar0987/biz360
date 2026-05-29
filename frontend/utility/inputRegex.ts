export const InputRegex = {
  EMAIL: /[^A-Za-z0-9@._-]/g,
  PHONE: /[^0-9]/g,
  NAME: /[^A-Za-z ]/g,
  NAME_WITH_DOT: /[^A-Za-z .]/g,
  USERNAME: /[^A-Za-z0-9_]/g,
  ALPHANUMERIC: /[^A-Za-z0-9]/g,
  ALPHANUMERIC_SPACE: /[^A-Za-z0-9 ]/g,
  ADDRESS: /[^A-Za-z0-9 ,.-]/g,
  PAN: /[^A-Z0-9]/g,
  GST: /[^A-Za-z0-9]/g,
  PINCODE: /[^0-9]/g,
  Amount: /[^0-9.]/g,
};
