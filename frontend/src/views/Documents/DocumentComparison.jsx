import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import jsPDF from 'jspdf';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  Grid,
  LinearProgress,
  MenuItem,
  Select,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Skeleton,
  Tooltip
} from '@mui/material';
import {
  AddCircleOutline,
  AutoAwesome,
  CompareArrows,
  Download,
  Description,
  ErrorOutline,
  RemoveCircleOutline,
  TrendingUp,
  WarningAmber,
  ExpandMore
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import PageHeader from '../../components/ui/PageHeader';
import OperationLoader from '../../components/common/OperationLoader';
import useOperationTimer from '../../hooks/useOperationTimer';

const FindingCard = ({ title, items, color, icon }) => {
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <Accordion
      defaultExpanded={title === 'Important Findings'}
      disableGutters
      variant="outlined"
      sx={{ borderRadius: '16px !important', borderColor: `${color}.light`, '&:before': { display: 'none' }, overflow: 'hidden', height: 'fit-content' }}
    >
      <AccordionSummary expandIcon={<ExpandMore />} sx={{ minHeight: 64, '& .MuiAccordionSummary-content': { alignItems: 'center', my: 1.25 } }}>
        <Box display="flex" alignItems="center" gap={1} width="100%">
          <Box sx={{ color: `${color}.main`, display: 'flex' }}>{icon}</Box>
          <Typography variant="h6" sx={{ fontWeight: 800, fontSize: '1rem' }}>{title}</Typography>
          <Chip label={items.length} size="small" color={color} sx={{ ml: 'auto', mr: 1 }} />
        </Box>
      </AccordionSummary>
      <AccordionDetails sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 1.5 }}>
        <Box display="flex" flexDirection="column" gap={1.25}>
          {items.map((item, index) => (
            <Box
              key={index}
              sx={{ p: 1.25, borderRadius: 2, bgcolor: 'action.hover', borderLeft: '3px solid', borderLeftColor: `${color}.main` }}
            >
              <Typography variant="body2" sx={{ lineHeight: 1.65 }}>{item.text}</Typography>
              {(item.document || item.section || item.page) && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
                  {[item.document, item.section ? `Section: ${item.section}` : null, item.page ? `Page: ${item.page}` : null].filter(Boolean).join(' • ')}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      </AccordionDetails>
    </Accordion>
  );
};

const DocumentComparison = () => {
  const [documentAId, setDocumentAId] = useState('');
  const [documentBId, setDocumentBId] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const comparisonTimer = useOperationTimer();

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['comparisonDocuments'],
    queryFn: async () => {
      const response = await api.get('/api/documents');
      return response.data;
    }
  });

  const documentA = useMemo(() => documents.find(doc => String(doc.id) === String(documentAId)), [documents, documentAId]);
  const documentB = useMemo(() => documents.find(doc => String(doc.id) === String(documentBId)), [documents, documentBId]);

  const handleCompare = async () => {
    if (!documentAId || !documentBId) {
      toast.warning('Select both documents before comparing.');
      return;
    }
    if (String(documentAId) === String(documentBId)) {
      toast.warning('Choose two different documents.');
      return;
    }

    setLoading(true);
    setReport(null);
    comparisonTimer.start('Preparing documents for comparison...');
    try {
      const response = await api.post('/api/documents/compare', {
        documentAId: Number(documentAId),
        documentBId: Number(documentBId)
      });
      setReport(response.data);
      comparisonTimer.finish('Comparison completed.');
    } catch (error) {
      const failureMessage = error.response?.data?.message || 'The AI comparison service failed.';
      comparisonTimer.fail(failureMessage);
      toast.error(failureMessage);
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = () => {
    if (!report) return;
    const pdf = new jsPDF();
    const margin = 14;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const addText = (text, y, size = 11, bold = false) => {
      pdf.setFont('helvetica', bold ? 'bold' : 'normal');
      pdf.setFontSize(size);
      const lines = pdf.splitTextToSize(String(text || ''), pageWidth - margin * 2);
      lines.forEach(line => {
        if (y > 278) { pdf.addPage(); y = 20; }
        pdf.text(line, margin, y);
        y += size * 0.52;
      });
      return y + 3;
    };

    let y = 18;
    y = addText('AI Smart Document Comparison', y, 18, true);
    y = addText(`Comparison date: ${new Date().toLocaleString()}`, y, 9);
    y = addText(`Document A: ${report.documentA}`, y, 11, true);
    y = addText(`Document B: ${report.documentB}`, y, 11, true);
    y = addText(`Overall similarity: ${Number(report.similarityScore || 0).toFixed(1)}%`, y, 13, true);
    y = addText('Executive Summary', y, 13, true);
    y = addText(report.executiveSummary, y);

    const sections = [
      ['Similarities', report.similarities],
      ['Differences', report.differences],
      ['Added Content', report.addedContent],
      ['Removed Content', report.removedContent],
      ['Modified Content', report.modifiedContent],
      ['Important Findings', report.importantFindings]
    ];
    sections.forEach(([title, findings]) => {
      if (!findings?.length) return;
      y = addText(title, y, 13, true);
      findings.forEach((finding, index) => {
        y = addText(`${index + 1}. ${finding.text}`, y);
        if (finding.document || finding.section || finding.page) {
          y = addText([finding.document, finding.section ? `Section: ${finding.section}` : null, finding.page ? `Page: ${finding.page}` : null].filter(Boolean).join(' • '), y, 8);
        }
      });
    });

    pdf.save(`AeroRAG-Comparison-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  return (
    <Box sx={{ animation: 'fadeIn 0.5s ease' }}>
      <PageHeader
        title="AI Smart Document Comparison"
        description="Compare two documents to identify similarities, meaningful differences, and important changes."
      />

      <Card sx={{ p: { xs: 2, sm: 3 }, mb: 3, borderRadius: 3, background: 'rgba(255,255,255,0.62)', backdropFilter: 'blur(14px)' }}>
        <Grid container spacing={2} alignItems="flex-end">
          <Grid item xs={12} md={5}>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 800 }}>Document A</Typography>
            <FormControl fullWidth>
              <Select value={documentAId} displayEmpty onChange={event => setDocumentAId(event.target.value)}>
                <MenuItem value="" disabled>Select first document</MenuItem>
                {documents.filter(doc => String(doc.id) !== String(documentBId)).map(doc => (
                  <MenuItem key={doc.id} value={doc.id}><Box display="flex" alignItems="center" gap={1}><Description fontSize="small" />{doc.name}</Box></MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2} sx={{ textAlign: 'center', pb: 0.5 }}>
            <CompareArrows sx={{ fontSize: 38, color: 'primary.main' }} />
          </Grid>
          <Grid item xs={12} md={5}>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 800 }}>Document B</Typography>
            <FormControl fullWidth>
              <Select value={documentBId} displayEmpty onChange={event => setDocumentBId(event.target.value)}>
                <MenuItem value="" disabled>Select second document</MenuItem>
                {documents.filter(doc => String(doc.id) !== String(documentAId)).map(doc => (
                  <MenuItem key={doc.id} value={doc.id}><Box display="flex" alignItems="center" gap={1}><Description fontSize="small" />{doc.name}</Box></MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12}>
            <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
              <Box>
                {documentA && documentB ? (
                  <Typography variant="caption" color="text.secondary">Ready to compare “{documentA.name}” with “{documentB.name}”</Typography>
                ) : (
                  <Typography variant="caption" color="text.secondary">Two approved or accessible documents can be compared.</Typography>
                )}
              </Box>
              <Button variant="contained" size="large" startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <AutoAwesome />} disabled={loading || isLoading || !documentAId || !documentBId} onClick={handleCompare}>
                {loading ? 'Analyzing...' : 'Compare Documents'}
              </Button>
            </Box>
          </Grid>
        </Grid>
        {loading && <LinearProgress sx={{ mt: 2, borderRadius: 2 }} />}
      </Card>

      {comparisonTimer.status !== 'idle' && (
        <Box sx={{ mb: 3 }}>
          <OperationLoader
            title="Document Comparison"
            status={comparisonTimer.status}
            message={comparisonTimer.message}
            elapsedMs={comparisonTimer.elapsedMs}
            completedInMs={comparisonTimer.completedInMs}
            progress={comparisonTimer.progress}
            error={comparisonTimer.error}
            centered
            onRetry={comparisonTimer.status === 'error' ? handleCompare : undefined}
          />
        </Box>
      )}

      {loading && (
        <Box display="flex" flexDirection="column" gap={2} aria-label="Loading comparison report">
          <Card sx={{ p: 3 }}><Skeleton variant="text" width="28%" height={32} /><Skeleton variant="rectangular" height={12} sx={{ borderRadius: 2, my: 2 }} /><Skeleton variant="text" /><Skeleton variant="text" width="82%" /></Card>
          <Grid container spacing={2}>{[1, 2, 3, 4].map(item => <Grid item xs={12} md={6} key={item}><Card sx={{ p: 2 }}><Skeleton variant="text" width="40%" height={28} /><Skeleton variant="rectangular" height={80} sx={{ borderRadius: 2, mt: 1 }} /></Card></Grid>)}</Grid>
        </Box>
      )}

      {!report && !loading && (
        <Alert icon={<CompareArrows />} severity="info" sx={{ borderRadius: 3 }}>Select two documents and run an AI comparison to generate a detailed report.</Alert>
      )}

      {report && (
        <Box display="flex" flexDirection="column" gap={3}>
          <Card variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
                <Box>
                  <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 800 }}>Overall similarity</Typography>
                  <Typography variant="h3" sx={{ fontWeight: 900, color: 'primary.main' }}>{Number(report.similarityScore || 0).toFixed(1)}%</Typography>
                </Box>
                <Button variant="outlined" startIcon={<Download />} onClick={downloadPdf}>Download PDF</Button>
              </Box>
              <LinearProgress variant="determinate" value={Math.max(0, Math.min(100, Number(report.similarityScore || 0)))} sx={{ my: 2, height: 10, borderRadius: 5 }} />
              <Divider sx={{ mb: 2 }} />
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>Executive Summary</Typography>
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>{report.executiveSummary}</Typography>
            </CardContent>
          </Card>

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}><FindingCard title="Similarities" items={report.similarities} color="success" icon={<TrendingUp />} /></Grid>
            <Grid item xs={12} md={6}><FindingCard title="Differences" items={report.differences} color="primary" icon={<CompareArrows />} /></Grid>
            <Grid item xs={12} md={4}><FindingCard title="Added Content" items={report.addedContent} color="success" icon={<AddCircleOutline />} /></Grid>
            <Grid item xs={12} md={4}><FindingCard title="Removed Content" items={report.removedContent} color="error" icon={<RemoveCircleOutline />} /></Grid>
            <Grid item xs={12} md={4}><FindingCard title="Modified Content" items={report.modifiedContent} color="warning" icon={<ErrorOutline />} /></Grid>
            <Grid item xs={12}><FindingCard title="Important Findings" items={report.importantFindings} color="warning" icon={<WarningAmber />} /></Grid>
          </Grid>
        </Box>
      )}
    </Box>
  );
};

export default DocumentComparison;
