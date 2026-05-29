import { searchSuppliers } from "@/store/slices/purchaseInvoiceSlice";
import {
  clearCustomerData,
  searchCustomer,
  searchExistingCustomer,
} from "@/store/slices/searchCustomerSlice";
import { getbusinessId } from "@/utility/siteConfig";
import { validateGSTIN } from "@/utility/validateGSTIN";
import { useRef, useState } from "react";
import { useDispatch } from "react-redux";

export const useInvoiceCustomerSearch = (type: "sales" | "purchase") => {
  const dispatch = useDispatch<any>();
  const debounceRef = useRef<any>(null);

  const [searchList, setSearchList] = useState<any[]>([]);
  const [searchMessage, setSearchMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const searchCustomerHandler = (
    text: string,
    customerType: string,
    formValues: any,
  ) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      if (!text || text.length < 3) {
        dispatch(clearCustomerData());
        setSearchList([]);
        return;
      }

      const gstResult = validateGSTIN(text);

      let payload: any = {};
      const business_id = await getbusinessId();

      if (customerType === "existing") payload = { search: text };
      else
        payload = gstResult.valid
          ? { gstin: text, business_id }
          : { b2b_id: text, business_id };

      const action =
        customerType === "existing"
          ? type === "purchase"
            ? searchSuppliers(payload.search)
            : searchExistingCustomer(payload)
          : searchCustomer(payload);

      const res = await dispatch(action);

      if (res?.payload?.status) {
        if (type === "purchase" && customerType === "existing") {
          const sellers = res.payload?.seller_info || [];
          const formatted = sellers.filter(Boolean).map((i: any) => {
            const gstin = i["gstin"]?.trim();
            return {
              ...i,
              gstin,
              label: `${i?.business_name ?? ""} (${gstin ?? ""})`,
              value: gstin,
            };
          });

          setSearchList(formatted);
        } else {
          const customers =
            // customerType === "notExisting"
            res.payload?.data?.gst || res.payload?.data?.customers;
          if (customers && customers.length > 0) {
            setSearchList(
              customers.map((i: any) => ({
                ...i,
                label: `${i?.customer_name || "-"} (${i?.gstin || "-"})`,
                value: i?.gstin || "",
              })),
            );
          }
        }

        setSearchMessage(res.payload?.message);
      } else {
        console.log("Error searching customer:", res || "Unknown error");
        setErrorMessage(res?.payload || "Something went wrong");
      }
    }, 400);
  };

  return {
    searchList,
    searchMessage,
    errorMessage,
    searchCustomerHandler,
    clear: () => dispatch(clearCustomerData()),
  };
};
