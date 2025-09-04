import { logInfo, logError } from './logger.js';

export const generateShortcode = (length = 6) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  logInfo('Generated shortcode', { shortcode: result });
  return result;
};

export const isValidUrl = (string) => {
  try {
    const url = new URL(string);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

export const saveUrlMapping = (mapping) => {
  try {
    const existingMappings = getUrlMappings();
    const updatedMappings = [...existingMappings, mapping];
    localStorage.setItem('urlMappings', JSON.stringify(updatedMappings));
    logInfo('URL mapping saved', { shortcode: mapping.shortcode });
  } catch (error) {
    logError('Failed to save URL mapping', error);
    throw error;
  }
};

export const getUrlMappings = () => {
  try {
    const mappings = JSON.parse(localStorage.getItem('urlMappings') || '[]');
    return mappings;
  } catch (error) {
    logError('Failed to retrieve URL mappings', error);
    return [];
  }
};

export const updateUrlClick = (shortcode, clickData) => {
  try {
    const mappings = getUrlMappings();
    const updatedMappings = mappings.map(mapping => {
      if (mapping.shortcode === shortcode) {
        return {
          ...mapping,
          clicks: [...(mapping.clicks || []), clickData],
          clickCount: (mapping.clickCount || 0) + 1,
        };
      }
      return mapping;
    });
    
    localStorage.setItem('urlMappings', JSON.stringify(updatedMappings));
    logInfo('URL click recorded', { shortcode, clickData });
  } catch (error) {
    logError('Failed to update URL click', error);
  }
};

export const getUrlByShortcode = (shortcode) => {
  const mappings = getUrlMappings();
  return mappings.find(mapping => mapping.shortcode === shortcode);
};