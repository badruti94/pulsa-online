export const getBrandByNoHp = (noHp: string): string => {
  const cleanNumber = noHp.replace(/\D/g, '').replace(/^(62|\+62)/, '0');
  const prefix = cleanNumber.slice(0, 4);

  const prefixMap: Record<string, string> = {
    '0811': 'TELKOMSEL',
    '0812': 'TELKOMSEL',
    '0813': 'TELKOMSEL',
    '0821': 'TELKOMSEL',
    '0822': 'TELKOMSEL',
    '0852': 'TELKOMSEL',
    '0853': 'TELKOMSEL',
    '0851': 'BY.U',
    '0856': 'INDOSAT',
    '0857': 'INDOSAT',
    '0895': 'TRI',
    '0896': 'TRI',
    '0897': 'TRI',
    '0898': 'TRI',
    '0899': 'TRI',
    '0817': 'XL',
    '0818': 'XL',
    '0819': 'XL',
    '0832': 'XL',
    '0833': 'XL',
    '0838': 'XL',
    '0859': 'XL',
    '0877': 'XL',
    '0878': 'XL',
    '0881': 'SMART',
    '0882': 'SMART',
    '0883': 'SMART',
    '0884': 'SMART',
    '0885': 'SMART',
    '0886': 'SMART',
    '0887': 'SMART',
    '0888': 'SMART',
    '0889': 'SMART',
  };

  return prefixMap[prefix] || 'UNKNOWN';
};
