import { useAppAlert } from "@/app/context/AlertContext";
import ReusableModal from "@/app/dashboard/sales-invoices/components/modal/ReusableModal";
import IconTextButton from "@/components/custom/IconTextButton";
import React, { useState } from "react";
import {
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useDispatch } from "react-redux";
import AddInvoiceItemForm from "../AddInvoiceItemForm";
import InvoiceItemsTable from "./InvoiceItemsTable";
import { invoiceItemFields } from "./itemsInputeField";

import AutocompleteInput from "@/app/dashboard/components/AutocompleteInput";
import { clearInventorySearch } from "@/store/slices/inventorySearchSlice";
import { deletePurchaseItem } from "@/store/slices/purchaseInvoicedeleteSlice";
import { Ionicons } from "@expo/vector-icons";
import {
  handleCreateItemService,
  handleDeleteItemService,
  handleUpdateItemService,
} from "../../services/invoiceItemService";
import { useInventorySearch } from "../../services/useInventorySearch";
import SummaryBox from "./SummaryBox";

interface Props {
  type: any;
  loadingValueChange: (value: boolean) => void;
  handleGetItems: (value: string) => void;
  invoiceId: string;
  invoiceData: any[];
  draftData: any;
  isEditState: boolean;
}

export default function InvoiceInputeField({
  type,
  loadingValueChange,
  invoiceId,
  handleGetItems,
  invoiceData,
  draftData,
  isEditState,
}: Props) {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const dispatch = useDispatch<any>();
  const { showAlert } = useAppAlert();
  const [apiErrorMessage, setApiErrorMessage] = React.useState("");
  const [invoiceItemId, setInvoiceItemId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [inventoryData, setInventoryData] = useState<any>(null);

  const initialValues = invoiceItemFields.reduce((acc: any, field) => {
    if (field.type !== "button") {
      acc[field.name] = "";
    }
    return acc;
  }, {});

  const getWidthClass = (width: "large" | "medium" | "small") => {
    switch (width) {
      case "large":
        return isMobile ? "w-[48%]" : "w-[37%]";
      case "medium":
        return isMobile ? "w-[48%]" : "w-[14%]";
      case "small":
        return isMobile ? "w-[48%]" : "w-[9%]";
      default:
        return "w-full";
    }
  };

  const handleCreate = (values: any, resetForm: any) => {
    const baseAmount = Number(values.taxable_value);
    const unitPrice = Number(values.unit_price || 0);
    const qty = Number(values.quantity || 0);

    const itemPrice = qty * unitPrice;
    const igstAmount = (
      (baseAmount * Number(values.igst_rate || 0)) /
      100
    ).toFixed(2);
    const cgstAmount = (
      (baseAmount * Number(values.cgst_rate || 0)) /
      100
    ).toFixed(2);
    const sgstAmount = (
      (baseAmount * Number(values.sgst_rate || 0)) /
      100
    ).toFixed(2);

    const item = {
      ...values,
      discount_type:
        type === "quotation" || type === "bids"
          ? values.discount_type?.toUpperCase()
          : values.discount_type,
      hsn_code: values.hsn_code?.[0]?.hsn_sac ?? "",
      ...(type === "purchase" && {
        purchase_invoice_item_id: invoiceItemId,
      }),
      ...(type === "quotation" && {
        quotation_item_id: invoiceItemId,
      }),
      // tax_type: "IGST",
      igst_amount: igstAmount,
      cgst_amount: cgstAmount,
      sgst_amount: sgstAmount,
    };

    handleCreateItemService(
      type,
      dispatch,
      invoiceId,
      item,
      resetForm,
      loadingValueChange,
      () => handleGetItems(invoiceId),
      setApiErrorMessage,
      setOpen,
    );
    // }
  };

  const handleUpdateItem = (values: any, resetForm: any) => {
    if (!invoiceItemId) {
      setApiErrorMessage("Invalid item ID for update");
      return;
    }

    handleUpdateItemService(
      dispatch,
      invoiceItemId.toString(),
      values,
      resetForm,
      loadingValueChange,
      () => handleGetItems(invoiceId),
      setApiErrorMessage,
      setInvoiceItemId,
      setOpen,
    );
  };

  const handleDeleteInvoiceItem = async (itemId: string) => {
    try {
      await dispatch(deletePurchaseItem(itemId)).unwrap();
      handleGetItems(invoiceId);
      showAlert({
        type: "success",
        message: "Purchase item deleted successfully",
      });
    } catch (error) {
      showAlert({
        type: "error",
        message: "Failed to delete purchase item",
      });
    }
  };

  const handleDeleteItem = (id: string) => {
    handleDeleteItemService(
      dispatch,
      id,
      loadingValueChange,
      () => handleGetItems(invoiceId),
      setApiErrorMessage,
    );
  };

  const {
    inventorySearch,
    handleInventorySearch,
    InventorySearchList,
    setInventorySearch,
    loading,
  } = useInventorySearch();

  const setPreFillValues = (row: any) => {
    const valuesToSet: any = {};

    invoiceItemFields.forEach((field) => {
      if (field.type === "button") return;

      let value = "";

      if (
        [
          "item_name",
          "hsn_code",
          "igst_rate",
          "cgst_rate",
          "sgst_rate",
          "unit_of_measure",
          "sku_item",
        ].includes(field.name)
      ) {
        value = row.inventory?.[field.name] ?? "";
      } else {
        value = row[field.name] ?? "";
      }

      valuesToSet[field.name] = value;
    });
    setOpen(true);
    setInventoryData(valuesToSet);
  };

  const handleOpenAddItem = () => {
    setApiErrorMessage("");

    setInventoryData({
      item_name: inventorySearch,
    });

    setOpen(true);
  };

  return (
    <View className="bg-white p-4 rounded-xl">
      <ReusableModal visible={open} onClose={() => setOpen(false)}>
        <AddInvoiceItemForm
          type={type}
          onClose={() => setOpen(false)}
          onSubmit={handleCreate}
          initialValues={inventoryData}
          draftData={draftData}
          apiErrorMessage={apiErrorMessage}
          setApiErrorMessage={setApiErrorMessage}
        />
      </ReusableModal>

      {isEditState && (
        <View className=" flex-row gap-3" style={{ zIndex: 999 }}>
          <View className=" flex-1">
            <AutocompleteInput
              placeholder={"Search Item / SKU Id"}
              value={inventorySearch}
              onChangeText={handleInventorySearch}
              data={InventorySearchList}
              onSelect={(item) => {
                const findItemData = invoiceData.find(
                  (inv) => inv.inventory_id === item.inventory_id as any,
                );

                if (findItemData) {
                  showAlert({
                    type: "warning",
                    message: `Item ${findItemData.inventory.item_name} /${findItemData.inventory.sku_item} already exist, Please update items data`,
                    onConfirm: () => {
                      setOpen(true);
                      setInvoiceItemId(findItemData.invoice_item_id);
                      setPreFillValues(findItemData);
                    },
                  });
                } else {
                  setOpen(true);
                  setInventoryData(item);
                }
                setInventorySearch("");
                dispatch(clearInventorySearch());
              }}
            />
          </View>

          <View className=" justify-center">
            <IconTextButton
              title="Add Item"
              bgColor="bg-purple-600"
              onPress={() => {
                setApiErrorMessage("");
                setInventoryData(null);
                setInventorySearch("");
                setOpen(true);
              }}
            />
          </View>
        </View>
      )}
      {/* <View> */}
      {InventorySearchList?.length == 0 && inventorySearch && (
        <View className=" flex-row items-center  ">
          <View>
            <Text className="text-red-500 flex-1">
              {inventorySearch} - Item not available, please add
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleOpenAddItem}
            className="flex-row items-center ml-2 p-2 bg-purple-500 rounded-xl "
          >
            <Ionicons name="add" size={14} color="white" />
            <Text className="text-white font-medium    text-sm">Add</Text>
          </TouchableOpacity>
        </View>
      )}
      {/* </View> */}

      {/* ================= TABLE ================= */}
      <InvoiceItemsTable
        isEditState={isEditState}
        invoiceData={invoiceData}
        onEdit={(row) => {
          console.log("Editing row:", row);
          if (type === "purchase") {
            setInvoiceItemId(row.purchase_invoice_item_id);
          } else if (type === "quotation" || type === "bids") {
            setInvoiceItemId(row.quotation_item_id);
          } else {
            setInvoiceItemId(row.invoice_item_id);
          }
          setPreFillValues(row);
        }}
        onDelete={(row) => {
          showAlert({
            type: "warning",
            message: `Are you sure you want to delete - ${row.inventory.item_name} ${row.inventory.sku_item}?`,
            onConfirm: () => {
              if (type === "purchase") {
                handleDeleteInvoiceItem(row?.purchase_invoice_item_id);
              } else {
                handleDeleteItem(row.invoice_item_id.toString());
              }
            },
          });
        }}
      />

      {/* ================= SUMMARY ================= */}
      {invoiceData?.length > 0 && (
        <View className="flex-row justify-end mt-4">
          <View className="w-full md:w-[48%]">
            <SummaryBox invoiceData={invoiceData} />
          </View>
        </View>
      )}
    </View>
  );
}
