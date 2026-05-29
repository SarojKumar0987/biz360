import { AppDispatch, RootState } from "@/store";
import { searchInventory } from "@/store/slices/inventorySearchSlice";
import debounce from "lodash.debounce";
import { useCallback, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export const useInventorySearch = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { items, loading } = useSelector(
    (state: RootState) => state.inventorySearch,
  );

  const [inventorySearch, setInventorySearch] = useState("");

  /* ---------------- HANDLE SEARCH ---------------- */
  // const handleInventorySearch = useCallback(
  //   (text: string) => {
  //     setInventorySearch(text);

  //     if (!text.trim()) return;
  //     const trimmed = text.trim();

  //     //   if (trimmed.length < 3) return;

  //     dispatch(searchInventory({ search: text }));
  //   },
  //   [dispatch],
  // );
  const debouncedSearch = useCallback(
    debounce((text: string) => {
      if (!text.trim()) return;

      dispatch(searchInventory({ search: text }));
    }, 500),
    [dispatch],
  );

  const handleInventorySearch = (text: string) => {
    setInventorySearch(text);
    debouncedSearch(text);
  };

  /* ---------------- FORMAT DATA FOR AUTOCOMPLETE ---------------- */
  const InventorySearchList = useMemo(() => {
    return (items || []).map((item: any) => ({
      ...item,
      label: `${item.item_name} ${item.sku_item || ""}`,
      value: item.inventory_id,
    }));
  }, [items]);

  return {
    inventorySearch,
    setInventorySearch,
    handleInventorySearch,
    InventorySearchList,
    loading,
  };
};

export const parseGstRates = (rates: string | number[]) => {
  if (!rates) return [];

  let parsedRates: number[] = [];

  // string case: "[0,5]"
  if (typeof rates === "string") {
    try {
      parsedRates = JSON.parse(rates);
    } catch {
      return [];
    }
  }

  // array case: [0, 5]
  if (Array.isArray(rates)) {
    parsedRates = rates;
  }

  return parsedRates.map((rate) => ({
    label: `${rate}%`,
    value: `${rate}`,
  }));
};
