export const APP_NAME = 'FlexiPass';

export interface BankCountry {
  code: string;
  name: string;
  flagEmoji: string;
  defaultCurrency: 'ZAR' | 'USD';
  supportedBanks: string[];
  p2pPayoutMethods: string[];
}

export const SUPPORTED_COUNTRIES: BankCountry[] = [
  {
    code: 'ZA',
    name: 'South Africa',
    flagEmoji: '🇿🇦',
    defaultCurrency: 'ZAR',
    supportedBanks: [
      'Capitec Bank',
      'First National Bank (FNB)',
      'Standard Bank',
      'Nedbank',
      'Absa Bank',
      'TymeBank',
      'Discovery Bank',
    ],
    p2pPayoutMethods: ['Ozow Instant EFT', 'Capitec Pay', 'FNB PayShap', 'Voucher Cash-out'],
  },
  {
    code: 'ZW',
    name: 'Zimbabwe',
    flagEmoji: '🇿🇼',
    defaultCurrency: 'USD',
    supportedBanks: ['CBZ Bank', 'Stanbic Bank Zim', 'CBOZ', 'EcoBank Zimbabwe', 'FBC Bank'],
    p2pPayoutMethods: ['EcoCash', 'OneMoney', 'Zipit Bank Transfer'],
  },
  {
    code: 'ZM',
    name: 'Zambia',
    flagEmoji: '🇿🇲',
    defaultCurrency: 'USD',
    supportedBanks: ['Zambia National Commercial Bank', 'Stanbic Zambia', 'FNB Zambia'],
    p2pPayoutMethods: ['MTN Mobile Money', 'Airtel Money', 'Zamtel'],
  },
  {
    code: 'BW',
    name: 'Botswana',
    flagEmoji: '🇧🇼',
    defaultCurrency: 'ZAR',
    supportedBanks: ['First National Bank Botswana', 'Absa Botswana', 'Stanbic Botswana'],
    p2pPayoutMethods: ['Orange Money', 'MyZaka', 'FNB eWallet'],
  },
];

export const MOBILE_NETWORKS = ['Vodacom', 'MTN', 'Cell C', 'Telkom'] as const;
