import React, { useEffect, useState } from 'react';
import { useDocumentStore } from '../../stores/documentStore';
import { documentService } from '../../services/documentService';
import { toast } from 'sonner';

interface CalculationSettings {
  discount_rate?: number;
  tax_country?: string;

  tax_1_enabled?: boolean;
  tax_1_name?: string;
  tax_1_rate?: number;

  tax_2_enabled?: boolean;
  tax_2_name?: string;
  tax_2_rate?: number;
}

export const CalculationSummary: React.FC = () => {
  const { activeDocument, updateActiveDocument } = useDocumentStore();

  const [discountInput, setDiscountInput] = useState<number>(0);
  const [savingDiscount, setSavingDiscount] = useState(false);

  if (!activeDocument) return null;

  /*
   * ---------------------------------------------------------
   * Calculation settings snapshot
   * ---------------------------------------------------------
   */

  const calculationSettings: CalculationSettings =
    (activeDocument.metadata_json as any)?.calculation_settings || {};

  /*
   * ---------------------------------------------------------
   * Financial values
   * ---------------------------------------------------------
   */

  const subtotal = Number(activeDocument.subtotal ?? 0);

  const discountAmount = Number(
    activeDocument.discount_amount ?? 0
  );

  const taxAmount = Number(
    activeDocument.tax_amount ?? 0
  );

  const totalAmount = Number(
    activeDocument.total_amount ?? 0
  );

  const paidAmount = Number(
    activeDocument.paid_amount ?? 0
  );

  const balanceAmount = Math.max(
    0,
    totalAmount - paidAmount
  );

  /*
   * ---------------------------------------------------------
   * Tax settings
   * ---------------------------------------------------------
   */

  const tax1Enabled =
    calculationSettings.tax_1_enabled === true;

  const tax1Name =
    calculationSettings.tax_1_name || 'CGST';

  const tax1Rate =
    Number(calculationSettings.tax_1_rate ?? 0);

  const tax2Enabled =
    calculationSettings.tax_2_enabled === true;

  const tax2Name =
    calculationSettings.tax_2_name || 'SGST';

  const tax2Rate =
    Number(calculationSettings.tax_2_rate ?? 0);

  /*
   * ---------------------------------------------------------
   * Sync discount input
   *
   * IMPORTANT:
   * Backend discount_amount becomes calculated amount.
   * Therefore percentage input must not directly use
   * activeDocument.discount_amount.
   * ---------------------------------------------------------
   */

  useEffect(() => {
    const settings =
      (activeDocument.metadata_json as any)?.calculation_settings;

    const savedRate = Number(
      settings?.discount_rate ?? 0
    );

    /*
     * For newly created documents the snapshot contains
     * the Business Settings default discount.
     *
     * If the user has already edited the discount during
     * this session, keep the local input value.
     */
    setDiscountInput((current) => {
      if (
        current === 0 &&
        savedRate > 0
      ) {
        return savedRate;
      }

      return current;
    });
  }, [
    activeDocument.id,
    activeDocument.metadata_json,
  ]);

  /*
   * ---------------------------------------------------------
   * Paid amount
   * ---------------------------------------------------------
   */

  const handlePaidAmountChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const rawValue = e.target.value;

    const value =
      rawValue === ''
        ? 0
        : Number(rawValue);

    if (
      !Number.isFinite(value) ||
      value < 0
    ) {
      return;
    }

    const nextBalance = Math.max(
      0,
      totalAmount - value
    );

    /*
     * Immediate UI update
     */
    updateActiveDocument({
      paid_amount: value,
      balance_amount: nextBalance,
    });

    /*
     * Persist to backend
     */
    try {
      const updatedDocument =
        await documentService.updateDocument(
          activeDocument.id,
          {
            paid_amount: value,
            balance_amount: nextBalance,
          }
        );

      updateActiveDocument(updatedDocument);
    } catch (error) {
      console.error(
        'Failed to update paid amount:',
        error
      );

      toast.error(
        'Failed to update paid amount'
      );
    }
  };

  /*
   * ---------------------------------------------------------
   * Discount change
   * ---------------------------------------------------------
   */

  const handleDiscountChange = async (
    value: number
  ) => {
    if (
      !Number.isFinite(value) ||
      value < 0
    ) {
      return;
    }

    setDiscountInput(value);

    /*
     * The backend currently expects discount_amount
     * as the discount input when discount_type=percentage.
     *
     * Backend then calculates the actual ₹ discount.
     */
    updateActiveDocument({
      discount_amount: value,
      discount_type: 'percentage',
    });

    setSavingDiscount(true);

    try {
      const updatedDocument =
        await documentService.updateDocument(
          activeDocument.id,
          {
            discount_amount: value,
            discount_type: 'percentage',
          }
        );

      /*
       * Backend response contains the calculated
       * discount amount, tax and total.
       */
      updateActiveDocument(updatedDocument);
    } catch (error) {
      console.error(
        'Failed to update discount:',
        error
      );

      toast.error(
        'Failed to update discount'
      );
    } finally {
      setSavingDiscount(false);
    }
  };

  /*
   * ---------------------------------------------------------
   * Tax breakdown
   *
   * Backend currently stores total tax in tax_amount.
   *
   * We display the configured tax components using the
   * taxable subtotal calculation.
   * ---------------------------------------------------------
   */

  const taxableSubtotal = Math.max(
    0,
    subtotal - discountAmount
  );

  const tax1Amount = tax1Enabled
    ? Number(
        (
          taxableSubtotal *
          (tax1Rate / 100)
        ).toFixed(2)
      )
    : 0;

  const tax2Amount = tax2Enabled
    ? Number(
        (
          taxableSubtotal *
          (tax2Rate / 100)
        ).toFixed(2)
      )
    : 0;

  /*
   * ---------------------------------------------------------
   * UI
   * ---------------------------------------------------------
   */

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-800">

      {/* Terms & Notes */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between">
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">
            Document Terms & Notes
          </label>

          <textarea
            rows={4}
            value={activeDocument.notes || ''}
            onChange={(e) =>
              updateActiveDocument({
                notes: e.target.value,
              })
            }
            placeholder="Enter payment instructions, bank account details, or terms..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 outline-none focus:border-indigo-500 transition-colors resize-none"
          />
        </div>
      </div>

      {/* Calculation Summary */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-3 glass-card">

        {/* Subtotal */}
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span>Subtotal</span>

          <span className="font-semibold text-slate-100">
            Rs. {subtotal.toFixed(2)}
          </span>
        </div>

        {/* Discount */}
        <div className="flex items-center justify-between text-xs text-slate-300">

          <div className="flex items-center gap-2">
            <span>Discount</span>

            <span className="text-[10px] text-slate-500">
              Percentage
            </span>
          </div>

          <div className="flex items-center gap-2">

            <div className="relative">
              <input
                type="number"
                min="0"
                step="0.01"
                value={discountInput}
                onChange={(e) => {
                  const value =
                    e.target.value === ''
                      ? 0
                      : Number(e.target.value);

                  setDiscountInput(
                    Number.isFinite(value)
                      ? Math.max(0, value)
                      : 0
                  );
                }}
                onBlur={() =>
                  handleDiscountChange(
                    discountInput
                  )
                }
                className="
                  w-20
                  bg-slate-950
                  border border-slate-800
                  rounded-lg
                  px-2
                  py-1
                  text-right
                  text-xs
                  text-slate-100
                  outline-none
                  focus:border-indigo-500
                "
              />

              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-500 pointer-events-none">
                %
              </span>
            </div>

            {savingDiscount && (
              <span className="text-[10px] text-slate-500">
                Saving...
              </span>
            )}
          </div>
        </div>

        {/* Calculated Discount Amount */}
        {discountAmount > 0 && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Discount Amount
            </span>

            <span className="font-medium text-rose-400">
              - Rs. {discountAmount.toFixed(2)}
            </span>
          </div>
        )}

        {/* Taxable Amount */}
        {discountAmount > 0 && (
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Taxable Amount</span>

            <span>
              Rs. {taxableSubtotal.toFixed(2)}
            </span>
          </div>
        )}

        {/* Tax 1 */}
        {tax1Enabled && (
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>
              {tax1Name}{' '}
              <span className="text-slate-500">
                ({tax1Rate}%)
              </span>
            </span>

            <span className="font-semibold text-slate-100">
              Rs. {tax1Amount.toFixed(2)}
            </span>
          </div>
        )}

        {/* Tax 2 */}
        {tax2Enabled && (
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>
              {tax2Name}{' '}
              <span className="text-slate-500">
                ({tax2Rate}%)
              </span>
            </span>

            <span className="font-semibold text-slate-100">
              Rs. {tax2Amount.toFixed(2)}
            </span>
          </div>
        )}

        {/* Total Tax */}
        {taxAmount > 0 && (
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Tax</span>

            <span className="font-semibold text-slate-200">
              Rs. {taxAmount.toFixed(2)}
            </span>
          </div>
        )}

        {/* Total */}
        <div className="border-t border-slate-800 pt-2 flex items-center justify-between">
          <span className="text-sm font-bold text-slate-100">
            Total Amount
          </span>

          <span className="text-base font-bold text-indigo-400">
            Rs. {totalAmount.toFixed(2)}
          </span>
        </div>

        {/* Payment */}
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-3">

          {/* Paid Amount */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-slate-400 whitespace-nowrap">
              Paid Amount
            </span>

            <div className="flex items-center">
              <span className="text-xs text-slate-500 mr-1">
                Rs.
              </span>

              <input
                type="number"
                min="0"
                step="0.01"
                value={paidAmount}
                onChange={handlePaidAmountChange}
                className="
                  w-28
                  bg-slate-900
                  border border-slate-700
                  rounded-lg
                  px-2.5
                  py-1.5
                  text-right
                  text-xs
                  font-semibold
                  text-emerald-400
                  outline-none
                  focus:border-emerald-500
                  focus:ring-1
                  focus:ring-emerald-500/30
                "
              />
            </div>
          </div>

          {/* Balance */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">
              Balance Due
            </span>

            <span className="font-bold text-rose-400">
              Rs. {balanceAmount.toFixed(2)}
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};