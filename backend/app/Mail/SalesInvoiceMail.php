<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Bus\Queueable;

class SalesInvoiceMail extends Mailable
{
    use Queueable, SerializesModels;

    protected $invoice;

    public function __construct($invoice)
    {
        $this->invoice = $invoice->load('items.inventory');
    }

    public function build()
    {
        $itemsHtml = '';

        foreach ($this->invoice->items as $item) {
            $itemsHtml .= "
                <tr>
                    <td>{$item->inventory->item_name}</td>
                    <td>{$item->quantity}</td>
                    <td>₹{$item->unit_price}</td>
                    <td>₹{$item->cgst_amount}</td>
                    <td>₹{$item->sgst_amount}</td>
                    <td><strong>₹{$item->total_amount}</strong></td>
                </tr>
            ";
        }

        $html = "
        <html>
        <body style='font-family: Arial; padding:20px;'>

            <h2>Sales Invoice</h2>

            <p><strong>Invoice No:</strong> {$this->invoice->invoice_number}</p>
            <p><strong>Total:</strong> ₹{$this->invoice->total_amount}</p>
            <p><strong>Due Date:</strong> {$this->invoice->due_date}</p>

            <hr>

            <table border='1' width='100%' cellpadding='8' cellspacing='0'>
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Unit Price</th>
                        <th>CGST</th>
                        <th>SGST</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    {$itemsHtml}
                </tbody>
            </table>

            <hr>

            <h3>Grand Total: ₹{$this->invoice->total_amount}</h3>

        </body>
        </html>
        ";

        return $this->subject("Invoice - {$this->invoice->invoice_number}")
                    ->html($html);
    }
}
