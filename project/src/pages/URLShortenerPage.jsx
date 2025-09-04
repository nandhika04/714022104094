import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  Alert,
  Chip,
  IconButton,
  Tooltip,
  Fade,
  CircularProgress,
} from '@mui/material';
import { Plus, Trash2, Copy, ExternalLink } from 'lucide-react';
import { generateShortcode, isValidUrl, saveUrlMapping } from '../utils/urlUtils.js';
import { logInfo, logError, logWarning } from '../utils/logger.js';

const URLShortenerPage = () => {
  const [urls, setUrls] = useState([
    { id: 1, originalUrl: '', validity: '', customShortcode: '', result: null, error: '' }
  ]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const addUrlField = () => {
    if (urls.length < 5) {
      logInfo('Adding new URL field', { currentCount: urls.length });
      const newId = Math.max(...urls.map(u => u.id)) + 1;
      setUrls([...urls, { id: newId, originalUrl: '', validity: '', customShortcode: '', result: null, error: '' }]);
    }
  };

  const removeUrlField = (id) => {
    if (urls.length > 1) {
      logInfo('Removing URL field', { id, remainingCount: urls.length - 1 });
      setUrls(urls.filter(url => url.id !== id));
    }
  };

  const updateUrl = (id, field, value) => {
    setUrls(urls.map(url => 
      url.id === id 
        ? { ...url, [field]: value, error: '', result: null }
        : url
    ));
    setSuccessMessage('');
  };

  const validateUrl = (urlData) => {
    if (!urlData.originalUrl.trim()) {
      return 'URL is required';
    }
    
    if (!isValidUrl(urlData.originalUrl)) {
      return 'Please enter a valid URL';
    }

    if (urlData.validity && (!Number.isInteger(Number(urlData.validity)) || Number(urlData.validity) <= 0)) {
      return 'Validity must be a positive integer (minutes)';
    }

    if (urlData.customShortcode && !/^[a-zA-Z0-9]{3,10}$/.test(urlData.customShortcode)) {
      return 'Shortcode must be 3-10 alphanumeric characters';
    }

    return null;
  };

  const checkShortcodeUniqueness = (shortcode, excludeId = null) => {
    const existingUrls = JSON.parse(localStorage.getItem('urlMappings') || '[]');
    const existingInForm = urls.filter(u => u.id !== excludeId && u.customShortcode === shortcode);
    
    return !existingUrls.some(url => url.shortcode === shortcode) && existingInForm.length === 0;
  };

  const handleSubmit = async () => {
    setLoading(true);
    logInfo('Starting URL shortening process', { urlCount: urls.length });

    const validUrls = urls.filter(url => url.originalUrl.trim());
    
    if (validUrls.length === 0) {
      setLoading(false);
      return;
    }

    const processedUrls = [];
    let hasErrors = false;

    for (const urlData of validUrls) {
      const validationError = validateUrl(urlData);
      if (validationError) {
        setUrls(prev => prev.map(url => 
          url.id === urlData.id 
            ? { ...url, error: validationError }
            : url
        ));
        hasErrors = true;
        logWarning('URL validation failed', { id: urlData.id, error: validationError });
        continue;
      }

      let shortcode = urlData.customShortcode;
      
      if (shortcode) {
        if (!checkShortcodeUniqueness(shortcode, urlData.id)) {
          setUrls(prev => prev.map(url => 
            url.id === urlData.id 
              ? { ...url, error: 'Shortcode already exists' }
              : url
          ));
          hasErrors = true;
          logWarning('Shortcode collision detected', { shortcode });
          continue;
        }
      } else {
        shortcode = generateShortcode();
        while (!checkShortcodeUniqueness(shortcode)) {
          shortcode = generateShortcode();
        }
      }

      const validity = urlData.validity ? parseInt(urlData.validity) : 30;
      const expiryDate = new Date(Date.now() + validity * 60 * 1000);
      
      const mapping = {
        shortcode,
        originalUrl: urlData.originalUrl,
        createdAt: new Date().toISOString(),
        expiryDate: expiryDate.toISOString(),
        clicks: [],
        clickCount: 0,
      };

      saveUrlMapping(mapping);
      
      const result = {
        shortUrl: `${window.location.origin}/${shortcode}`,
        expiryDate: expiryDate,
        shortcode,
      };

      processedUrls.push({ id: urlData.id, result });
      
      setUrls(prev => prev.map(url => 
        url.id === urlData.id 
          ? { ...url, result, error: '' }
          : url
      ));

      logInfo('URL shortened successfully', { 
        originalUrl: urlData.originalUrl, 
        shortcode, 
        validity 
      });
    }

    setLoading(false);
    
    if (!hasErrors && processedUrls.length > 0) {
      setSuccessMessage(`Successfully shortened ${processedUrls.length} URL(s)!`);
    }
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      logInfo('URL copied to clipboard', { url: text });
    } catch (err) {
      logError('Failed to copy to clipboard', err);
    }
  };

  const openUrl = (url) => {
    window.open(url, '_blank');
    logInfo('Opening URL in new tab', { url });
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, textAlign: 'center', color: '#2E1065' }}>
        URL Shortener
      </Typography>

      {successMessage && (
        <Fade in={!!successMessage}>
          <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
            {successMessage}
          </Alert>
        </Fade>
      )}

      <Card className="hover-lift" sx={{ mb: 4 }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ color: '#7B1FA2' }}>
              Shorten Your URLs
            </Typography>
            {urls.length < 5 && (
              <Button
                startIcon={<Plus size={20} />}
                onClick={addUrlField}
                variant="outlined"
                sx={{ borderColor: '#7B1FA2', color: '#7B1FA2' }}
              >
                Add URL ({urls.length}/5)
              </Button>
            )}
          </Box>

          <Grid container spacing={3}>
            {urls.map((urlData) => (
              <Grid item xs={12} key={urlData.id}>
                <Card variant="outlined" sx={{ p: 2, borderColor: urlData.error ? 'error.main' : '#E1BEE7' }}>
                  <Grid container spacing={2} alignItems="flex-start">
                    <Grid item xs={12} md={5}>
                      <TextField
                        label="Original URL"
                        value={urlData.originalUrl}
                        onChange={(e) => updateUrl(urlData.id, 'originalUrl', e.target.value)}
                        fullWidth
                        error={!!urlData.error && urlData.error.includes('URL')}
                        placeholder="https://example.com"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            '&:hover fieldset': {
                              borderColor: '#7B1FA2',
                            },
                          },
                        }}
                      />
                    </Grid>
                    
                    <Grid item xs={12} md={2}>
                      <TextField
                        label="Validity (min)"
                        value={urlData.validity}
                        onChange={(e) => updateUrl(urlData.id, 'validity', e.target.value)}
                        fullWidth
                        type="number"
                        placeholder="30"
                        error={!!urlData.error && urlData.error.includes('Validity')}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            '&:hover fieldset': {
                              borderColor: '#7B1FA2',
                            },
                          },
                        }}
                      />
                    </Grid>
                    
                    <Grid item xs={12} md={3}>
                      <TextField
                        label="Custom Shortcode (optional)"
                        value={urlData.customShortcode}
                        onChange={(e) => updateUrl(urlData.id, 'customShortcode', e.target.value)}
                        fullWidth
                        placeholder="mycustom"
                        error={!!urlData.error && urlData.error.includes('Shortcode')}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            '&:hover fieldset': {
                              borderColor: '#7B1FA2',
                            },
                          },
                        }}
                      />
                    </Grid>
                    
                    <Grid item xs={12} md={2} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {urls.length > 1 && (
                        <Tooltip title="Remove URL">
                          <IconButton 
                            onClick={() => removeUrlField(urlData.id)}
                            sx={{ color: '#d32f2f' }}
                          >
                            <Trash2 size={20} />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Grid>
                  </Grid>

                  {urlData.error && (
                    <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                      {urlData.error}
                    </Alert>
                  )}

                  {urlData.result && (
                    <Fade in={!!urlData.result}>
                      <Box sx={{ mt: 2, p: 2, backgroundColor: '#F3E5F5', borderRadius: 2 }}>
                        <Typography variant="subtitle2" gutterBottom sx={{ color: '#7B1FA2', fontWeight: 600 }}>
                          ✅ URL Shortened Successfully
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                          <Typography variant="body2" sx={{ flex: 1, wordBreak: 'break-all' }}>
                            {urlData.result.shortUrl}
                          </Typography>
                          <Tooltip title="Copy URL">
                            <IconButton 
                              size="small" 
                              onClick={() => copyToClipboard(urlData.result.shortUrl)}
                              sx={{ color: '#7B1FA2' }}
                            >
                              <Copy size={16} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Open URL">
                            <IconButton 
                              size="small" 
                              onClick={() => openUrl(urlData.result.shortUrl)}
                              sx={{ color: '#7B1FA2' }}
                            >
                              <ExternalLink size={16} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                        <Typography variant="caption" sx={{ color: '#512DA8' }}>
                          Expires: {urlData.result.expiryDate.toLocaleDateString()} at {urlData.result.expiryDate.toLocaleTimeString()}
                        </Typography>
                      </Box>
                    </Fade>
                  )}
                </Card>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <Button
              variant="contained"
              size="large"
              onClick={handleSubmit}
              disabled={loading || !urls.some(url => url.originalUrl.trim())}
              sx={{
                bgcolor: '#7B1FA2',
                '&:hover': {
                  bgcolor: '#4A148C',
                },
                px: 4,
                py: 1.5,
                fontSize: '1.1rem',
              }}
            >
              {loading ? (
                <>
                  <CircularProgress size={20} sx={{ mr: 1, color: 'white' }} />
                  Processing...
                </>
              ) : (
                'Shorten URLs'
              )}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default URLShortenerPage;