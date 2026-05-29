import { calculateRowAmounts } from "./../../services/calculateRowAmounts";
export const invoiceItemColumns = (isEditState: boolean) => {
  const columns = [];

  if (isEditState) {
    columns.push({
      header: "Actions",
      accessor: "invoice_item_id",
    });
  }
  columns.push(
    {
      header: "Item Name / SKU",
      accessor: "item_name",
      render: (_: any, row: any) => {
        const itemName = row.inventory?.item_name?.trim() || "";
        const sku = row.inventory?.sku_item?.trim();

        return sku ? `${itemName} / ${sku}` : itemName;
      },
    },
    {
      header: "Rate",
      accessor: "inventory.unit_price",
      render: (_: any, row: any) =>
        row.inventory
          ? `${row.inventory.unit_price}/${row.inventory.unit_of_measure || "Unit"}`
          : "-",
    },
    {
      header: "Qty",
      accessor: "quantity",
    },
    {
      header: "Amount",
      accessor: "amount",
      render: (_: any, row: any) => {
        const { baseAmount } = calculateRowAmounts(row);
        return baseAmount.toFixed(2);
      },
    },
    {
      header: "Discount",
      accessor: "discount_calc",
      render: (_: any, row: any) => {
        const { discountText } = calculateRowAmounts(row);
        return discountText;
      },
    },
    {
      header: "Dis Amount",
      accessor: "discount_amount",
      render: (_: any, row: any) => {
        const { discountAmount } = calculateRowAmounts(row);
        return discountAmount.toFixed(2);
      },
    },
    {
      header: "Taxable Amount",
      accessor: "taxable_amount",
      render: (_: any, row: any) => {
        const { taxableAmount } = calculateRowAmounts(row);
        return taxableAmount.toFixed(2);
      },
    },

    {
      header: "Tax Rate",
      accessor: "tax_rate",
      render: (_: any, row: any) => {
        const { taxRateText } = calculateRowAmounts(row);
        return taxRateText;
      },
    },

    {
      header: "GST Value",
      accessor: "taxable_value",
      render: (_: any, row: any) => {
        const { taxAmount } = calculateRowAmounts(row);
        return taxAmount.toFixed(2);
      },
    },

    {
      header: "Total Amount",
      accessor: "total_amount",
    },
  );
  return columns;
};
