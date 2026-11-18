export interface TaxPreset {
  tax1Name: string;
  tax1Rate: number;
  tax2Enabled: boolean;
  tax2Name: string;
  tax2Rate: number;
}

export const TAX_COUNTRY_PRESETS: Record<string, TaxPreset> = {
  India: {
    tax1Name: 'CGST',
    tax1Rate: 9,
    tax2Enabled: true,
    tax2Name: 'SGST',
    tax2Rate: 9,
  },

  USA: {
    tax1Name: 'Sales Tax',
    tax1Rate: 0,
    tax2Enabled: false,
    tax2Name: 'Tax 2',
    tax2Rate: 0,
  },

  UK: {
    tax1Name: 'VAT',
    tax1Rate: 20,
    tax2Enabled: false,
    tax2Name: 'Tax 2',
    tax2Rate: 0,
  },

  UAE: {
    tax1Name: 'VAT',
    tax1Rate: 5,
    tax2Enabled: false,
    tax2Name: 'Tax 2',
    tax2Rate: 0,
  },

  Canada: {
    tax1Name: 'Sales Tax',
    tax1Rate: 0,
    tax2Enabled: false,
    tax2Name: 'Tax 2',
    tax2Rate: 0,
  },

  Australia: {
    tax1Name: 'GST',
    tax1Rate: 10,
    tax2Enabled: false,
    tax2Name: 'Tax 2',
    tax2Rate: 0,
  },

  Other: {
    tax1Name: 'Tax 1',
    tax1Rate: 0,
    tax2Enabled: false,
    tax2Name: 'Tax 2',
    tax2Rate: 0,
  },
};

export const TAX_COUNTRIES = Object.keys(TAX_COUNTRY_PRESETS);