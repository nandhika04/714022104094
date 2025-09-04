import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { Copy, ExternalLink, Calendar, MousePointer, MapPin, Expand as ExpandMore } from 'lucide-react';
import { getUrlMappings } from '../utils/urlUtils.js';
import { logInfo } from '../utils/logger.js';

const StatisticsPage = () => {
  const [urlMappings, setUrlMappings] = useState([]);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = () => {
    const mappings = getUrlMappings();
    logInfo('Loading URL statistics', { count: mappings.length });
    setUrlMappings(mappings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      logInfo('URL copied to clipboard from statistics', { url: text });
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const openUrl = (url) => {
    window.open(url, '_blank');
    logInfo('Opening URL from statistics page', { url });
  };

  const isExpired = (expiryDate) => {
    return new Date() > new Date(expiryDate);
  };

  const getStatusChip = (mapping) => {
    if (isExpired(mapping.expiryDate)) {
      return <Chip label="Expired" color="error" size="small" />;
    }
    return <Chip label="Active" color="success" size="small" />;
  };

  if (urlMappings.length === 0) {
    return (
      <Box>
        <Typography variant="h4" gutterBottom sx={{ mb: 4, textAlign: 'center', color: '#2E1065' }}>
          URL Statistics
        </Typography>
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          No URLs have been shortened yet. Create some short URLs first to see statistics here.
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, textAlign: 'center', color: '#2E1065' }}>
        URL Statistics
      </Typography>

      <Typography variant="body1" sx={{ mb: 3, color: '#512DA8', textAlign: 'center' }}>
        Total URLs: {urlMappings.length} | Total Clicks: {urlMappings.reduce((sum, url) => sum + url.clickCount, 0)}
      </Typography>

      <Grid container spacing={3}>
        {urlMappings.map((mapping) => (
          <Grid item xs={12} key={mapping.shortcode}>
            <Card className="hover-lift">
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Typography variant="h6" sx={{ color: '#7B1FA2', fontWeight: 600 }}>
                        /{mapping.shortcode}
                      </Typography>
                      {getStatusChip(mapping)}
                    </Box>
                    
                    <Typography variant="body2" sx={{ color: '#666', wordBreak: 'break-all', mb: 2 }}>
                      {mapping.originalUrl}
                    </Typography>

                    <Grid container spacing={2} sx={{ mb: 2 }}>
                      <Grid item xs={12} sm={6} md={3}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Calendar size={16} color="#7B1FA2" />
                          <Typography variant="caption">
                            Created: {new Date(mapping.createdAt).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Calendar size={16} color="#7B1FA2" />
                          <Typography variant="caption">
                            Expires: {new Date(mapping.expiryDate).toLocaleDateString()}
                          </Typography>
                        </Box>
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <MousePointer size={16} color="#7B1FA2" />
                          <Typography variant="caption">
                            Clicks: {mapping.clickCount}
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <Tooltip title="Copy Short URL">
                      <IconButton 
                        onClick={() => copyToClipboard(`${window.location.origin}/${mapping.shortcode}`)}
                        sx={{ color: '#7B1FA2' }}
                      >
                        <Copy size={20} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Open Short URL">
                      <IconButton 
                        onClick={() => openUrl(`${window.location.origin}/${mapping.shortcode}`)}
                        sx={{ color: '#7B1FA2' }}
                      >
                        <ExternalLink size={20} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </Box>

                {mapping.clicks && mapping.clicks.length > 0 && (
                  <Accordion sx={{ mt: 2 }}>
                    <AccordionSummary
                      expandIcon={<ExpandMore />}
                      sx={{ backgroundColor: '#F3E5F5' }}
                    >
                      <Typography variant="subtitle2" sx={{ color: '#7B1FA2', fontWeight: 600 }}>
                        Click Details ({mapping.clicks.length} clicks)
                      </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <TableContainer component={Paper} variant="outlined">
                        <Table size="small">
                          <TableHead>
                            <TableRow sx={{ backgroundColor: '#F3E5F5' }}>
                              <TableCell sx={{ fontWeight: 600, color: '#7B1FA2' }}>Timestamp</TableCell>
                              <TableCell sx={{ fontWeight: 600, color: '#7B1FA2' }}>Source</TableCell>
                              <TableCell sx={{ fontWeight: 600, color: '#7B1FA2' }}>Location</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {mapping.clicks.map((click, index) => (
                              <TableRow key={index} hover>
                                <TableCell>
                                  {new Date(click.timestamp).toLocaleString()}
                                </TableCell>
                                <TableCell>
                                  <Chip 
                                    label={click.source} 
                                    size="small" 
                                    variant="outlined"
                                    sx={{ borderColor: '#7B1FA2', color: '#7B1FA2' }}
                                  />
                                </TableCell>
                                <TableCell>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <MapPin size={14} color="#7B1FA2" />
                                    {click.location}
                                  </Box>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </AccordionDetails>
                  </Accordion>
                )}

                {(!mapping.clicks || mapping.clicks.length === 0) && (
                  <Box sx={{ mt: 2, p: 2, backgroundColor: '#F3E5F5', borderRadius: 2, textAlign: 'center' }}>
                    <Typography variant="body2" sx={{ color: '#512DA8', fontStyle: 'italic' }}>
                      No clicks recorded yet
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default StatisticsPage;