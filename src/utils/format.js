export const formatNumber = (value, language) => new Intl.NumberFormat(language === 'bn' ? 'bn-BD' : 'en-IN').format(value);
