import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import {
  Box,
  Card,
  Typography,
  Grid,
  Button,
  Checkbox,
  FormControlLabel,
  Divider,
  CircularProgress,
  LinearProgress,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Tooltip,
  IconButton,
  Alert,
  Stack,
  Switch,
} from '@mui/material';
import {
  FileText,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Download,
  FileSpreadsheet,
  Copy,
  Sparkles,
  Layers,
  Filter,
} from 'lucide-react';
import { toast } from 'react-toastify';
import {
  exportDeadlinesToPDF,
  exportDeadlinesToXLSX,
  stripUuidPrefix,
} from '../../utils/deadlineExport';

const SUPPORTED_EXTENSIONS = ['.pdf', '.docx', '.doc', '.txt', '.md', '.csv'];

const isEligibleDocument = (doc) => {
  if (!doc || doc.status !== 'APPROVED') return false;
  const name = (doc.name || '').toLowerCase();
  return SUPPORTED_EXTENSIONS.some((ext) => name.endsWith(ext));
};

const parseDateValue = (dateStr) => {
  if (!dateStr || dateStr === 'Relative / Ambiguous' || dateStr === 'N/A') return null;
  const parsed = new Date(dateStr.replace(' ', 'T'));
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const getTemporalStatus = (dateStr, isRelative) => {
  if (isRelative || !dateStr || dateStr === 'Relative / Ambiguous') return 'Relative';
  const d = parseDateValue(dateStr);
  if (!d) return 'Ambiguous';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  return target < today ? 'Overdue' : 'Upcoming';
};

const DeadlineExtractor = () => {
  const [selectedIds, setSelectedIds] = useState([]);
  const [docStatuses, setDocStatuses] = useState({});
  const [isExtracting, setIsExtracting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentDocName, setCurrentDocName] = useState('');
  const [results, setResults] = useState([]);
  const [processedCount, setProcessedCount] = useState(0);

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [docFilter, setDocFilter] = useState('ALL');
  const [groupByDoc, setGroupByDoc] = useState(false);

  const extractingRef = useRef(false);

  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['deadlineDocs'],
    queryFn: async () => {
      const res = await api.get('/api/documents');
      return (res.data || []).filter(isEligibleDocument);
    },
  });

  // Automatically select all eligible documents on load
  useEffect(() => {
    if (documents.length > 0) {
      setSelectedIds(documents.map((d) => d.id));
    }
  }, [documents]);

  const allSelected = documents.length > 0 && selectedIds.length === documents.length;

  const handleToggleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(documents.map((d) => d.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleDoc = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const normalizeItems = (rawDeadlines, doc) => {
    if (!rawDeadlines) return [];
    const arr = Array.isArray(rawDeadlines)
      ? rawDeadlines
      : typeof rawDeadlines === 'string'
      ? [{ date: 'N/A', event: rawDeadlines }]
      : [];

    return arr.map((item, idx) => {
      const dateStr = item.date || item.expiry || 'Date not specified';
      const isRelative = Boolean(
        item.isRelative ||
          dateStr === 'Relative / Ambiguous' ||
          dateStr === 'Awaiting reference event'
      );
      const temporalStatus = getTemporalStatus(dateStr, isRelative);
      const parsedDate = parseDateValue(dateStr);
      const fallbackDateDisplay = parsedDate
        ? parsedDate.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : isRelative
        ? 'Awaiting reference event'
        : 'Date not specified';

      return {
        id: `${doc.id}-${idx}-${dateStr}`,
        docId: doc.id,
        documentName: stripUuidPrefix(item.Document || doc.name),
        date: dateStr,
        dueDateDisplay: item.dueDateDisplay || fallbackDateDisplay,
        dueTimeDisplay: item.dueTimeDisplay || '—',
        parsedDate,
        event: item.event || item.description || 'Deadline identified',
        type: item.type || 'General',
        priority: item.priority || 'Medium',
        responsible: item.responsible || 'Unassigned',
        requirements: item.requirements || '',
        context: item.context || item.event || '',
        pageRef: item.pageRef || 'N/A',
        isRelative,
        temporalStatus,
      };
    });
  };

  const extractSingleDoc = async (doc) => {
    setDocStatuses((prev) => ({
      ...prev,
      [doc.id]: { status: 'processing', error: null, count: 0 },
    }));
    try {
      const res = await api.post(`/api/ai/deadlines/${doc.id}`);
      const normalized = normalizeItems(res.data?.deadlines, doc);
      setDocStatuses((prev) => ({
        ...prev,
        [doc.id]: { status: 'success', error: null, count: normalized.length },
      }));
      return normalized;
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Extraction failed';
      setDocStatuses((prev) => ({
        ...prev,
        [doc.id]: { status: 'error', error: msg, count: 0 },
      }));
      return [];
    }
  };

  // Requirement 2: Clicking Extract Deadlines automatically selects ALL eligible documents
  const handleExtractAll = async () => {
    if (extractingRef.current || documents.length === 0) return;

    extractingRef.current = true;
    setIsExtracting(true);
    setProgress(0);
    setProcessedCount(0);
    setResults([]);

    // Force-select all eligible documents
    const allIds = documents.map((d) => d.id);
    setSelectedIds(allIds);

    const initialStatuses = {};
    documents.forEach((d) => {
      initialStatuses[d.id] = { status: 'pending', error: null, count: 0 };
    });
    setDocStatuses(initialStatuses);

    const accumulated = [];
    for (let i = 0; i < documents.length; i++) {
      const doc = documents[i];
      setCurrentDocName(doc.name);
      const items = await extractSingleDoc(doc);
      accumulated.push(...items);
      setResults([...accumulated]);
      setProcessedCount(i + 1);
      setProgress(Math.round(((i + 1) / documents.length) * 100));
    }

    setCurrentDocName('');
    setIsExtracting(false);
    extractingRef.current = false;
    window.dispatchEvent(new Event('refreshNotifications'));

    if (accumulated.length > 0) {
      toast.success(`Extracted ${accumulated.length} deadline(s) across ${documents.length} document(s).`);
    } else {
      toast.info('Extraction complete. No deadlines were found in the processed documents.');
    }
  };

  const handleRetryDoc = async (doc) => {
    if (isExtracting) return;
    setCurrentDocName(doc.name);
    const items = await extractSingleDoc(doc);
    setResults((prev) => {
      const withoutOld = prev.filter((r) => r.docId !== doc.id);
      return [...withoutOld, ...items];
    });
    setCurrentDocName('');
    toast.success(`Retried ${doc.name}: ${items.length} deadline(s) found.`);
  };

  // Mark duplicates across multiple documents & sort by due date
  const enrichedResults = useMemo(() => {
    const seen = new Map();
    results.forEach((item) => {
      const key = `${item.date}::${item.type}`.toLowerCase();
      seen.set(key, (seen.get(key) || 0) + 1);
    });

    return [...results]
      .map((item) => {
        const key = `${item.date}::${item.type}`.toLowerCase();
        return {
          ...item,
          isDuplicate: (seen.get(key) || 0) > 1,
        };
      })
      .sort((a, b) => {
        if (a.parsedDate && b.parsedDate) return a.parsedDate - b.parsedDate;
        if (a.parsedDate) return -1;
        if (b.parsedDate) return 1;
        return a.documentName.localeCompare(b.documentName);
      });
  }, [results]);

  // KPI metrics
  const metrics = useMemo(() => {
    const total = enrichedResults.length;
    const upcoming = enrichedResults.filter((r) => r.temporalStatus === 'Upcoming').length;
    const overdue = enrichedResults.filter((r) => r.temporalStatus === 'Overdue').length;
    const highPriority = enrichedResults.filter((r) => r.priority === 'High').length;
    return { total, upcoming, overdue, highPriority };
  }, [enrichedResults]);

  // Filtered results
  const filteredResults = useMemo(() => {
    return enrichedResults.filter((item) => {
      if (docFilter !== 'ALL' && item.documentName !== docFilter) return false;
      if (statusFilter === 'UPCOMING' && item.temporalStatus !== 'Upcoming') return false;
      if (statusFilter === 'OVERDUE' && item.temporalStatus !== 'Overdue') return false;
      if (statusFilter === 'HIGH' && item.priority !== 'High') return false;
      return true;
    });
  }, [enrichedResults, statusFilter, docFilter]);

  const groupedResults = useMemo(() => {
    const groups = {};
    filteredResults.forEach((item) => {
      if (!groups[item.documentName]) groups[item.documentName] = [];
      groups[item.documentName].push(item);
    });
    return groups;
  }, [filteredResults]);

  // Exports
  const handleExportCSV = () => {
    if (filteredResults.length === 0) return;
    const headers = [
      'Due Date',
      'Status',
      'Priority',
      'Task / Event',
      'Document',
      'Responsible',
      'Page / Section',
      'Context',
    ];
    const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filteredResults.map((r) =>
      [
        r.date,
        r.temporalStatus,
        r.priority,
        r.event,
        r.documentName,
        r.responsible,
        r.pageRef,
        r.context,
      ]
        .map(escape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `deadlines-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported CSV report.');
  };

  const failedDocs = useMemo(() => {
    return documents
      .filter((d) => docStatuses[d.id]?.status === 'error')
      .map((d) => ({ name: d.name, error: docStatuses[d.id]?.error || 'Extraction failed' }));
  }, [documents, docStatuses]);

  const handleExportExcel = () => {
    if (filteredResults.length === 0 && failedDocs.length === 0) return;
    exportDeadlinesToXLSX({
      results: filteredResults,
      failedDocs,
      metrics,
      totalDocs: processedCount || documents.length,
    });
    toast.success('Exported professional Excel (.xlsx) workbook.');
  };

  const handleExportPDF = () => {
    if (filteredResults.length === 0 && failedDocs.length === 0) return;
    exportDeadlinesToPDF({
      results: filteredResults,
      failedDocs,
      metrics,
      totalDocs: processedCount || documents.length,
    });
    toast.success('Downloaded corporate PDF report.');
  };

  const handleCopyAll = async () => {
    if (filteredResults.length === 0) return;
    const text = filteredResults
      .map(
        (r) =>
          `[${r.date}] (${r.priority} | ${r.temporalStatus}) ${r.event} | Doc: ${r.documentName} (${r.pageRef}) | Owner: ${r.responsible}`
      )
      .join('\n');
    await navigator.clipboard.writeText(text);
    toast.success('Copied extracted deadlines to clipboard.');
  };

  const renderPriorityChip = (priority) => {
    const color =
      priority === 'High' ? 'error' : priority === 'Medium' ? 'warning' : 'default';
    return <Chip label={priority} size="small" color={color} />;
  };

  const renderTemporalChip = (status) => {
    const color =
      status === 'Overdue' ? 'error' : status === 'Upcoming' ? 'success' : 'info';
    return <Chip label={status} size="small" variant="outlined" color={color} />;
  };

  const renderTable = (items) => (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 700 }}>Due Date</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Task / Activity</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Document & Ref</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Owner</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Priority</TableCell>
            <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((row) => (
            <TableRow key={row.id} hover>
              <TableCell sx={{ whiteSpace: 'nowrap', fontWeight: 600 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Calendar size={14} />
                  <Box>
                    <Typography variant="body2" fontWeight={600}>
                      {row.dueDateDisplay}
                    </Typography>
                    {row.dueTimeDisplay && row.dueTimeDisplay !== '—' && (
                      <Typography variant="caption" color="text.secondary">
                        {row.dueTimeDisplay}
                      </Typography>
                    )}
                  </Box>
                </Stack>
              </TableCell>
              <TableCell sx={{ maxWidth: 320 }}>
                <Typography variant="body2" fontWeight={600}>
                  {row.event}
                </Typography>
                {row.context && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mt: 0.4 }}
                  >
                    {row.context}
                  </Typography>
                )}
                {row.isDuplicate && (
                  <Chip
                    label="Duplicate across docs"
                    size="small"
                    color="secondary"
                    variant="outlined"
                    sx={{ mt: 0.5, height: 20, fontSize: '0.68rem' }}
                  />
                )}
              </TableCell>
              <TableCell>
                <Typography variant="body2" fontWeight={600}>
                  {row.documentName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {row.pageRef}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2">{row.responsible}</Typography>
              </TableCell>
              <TableCell>{renderPriorityChip(row.priority)}</TableCell>
              <TableCell>{renderTemporalChip(row.temporalStatus)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );

  return (
    <Box>
      {/* Header */}
      <Box
        sx={{
          mb: 3,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-0.8px' }}>
            AI Deadline & Expiration Extractor
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Automatically scan all approved documents for explicit & relative deadlines
          </Typography>
        </Box>

        <Button
          variant="contained"
          size="large"
          disabled={isExtracting || documents.length === 0}
          onClick={handleExtractAll}
          startIcon={
            isExtracting ? <CircularProgress size={18} color="inherit" /> : <Sparkles size={18} />
          }
          sx={{ px: 3, py: 1.25 }}
        >
          {isExtracting
            ? `Extracting (${progress}%)...`
            : `Extract Deadlines (${documents.length} Docs)`}
        </Button>
      </Box>

      {/* Real-time Progress Bar */}
      {isExtracting && (
        <Card sx={{ p: 2.5, mb: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="subtitle2" fontWeight={700}>
              Processing: {currentDocName || 'Preparing...'}
            </Typography>
            <Typography variant="subtitle2" fontWeight={700} color="primary.main">
              {progress}% ({processedCount}/{documents.length})
            </Typography>
          </Stack>
          <LinearProgress variant="determinate" value={progress} sx={{ height: 8, borderRadius: 4 }} />
        </Card>
      )}

      <Grid container spacing={3}>
        {/* Left: Document Selection & Per-Document Status */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ p: 2.5, height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="subtitle1" fontWeight={700}>
                Eligible Documents
              </Typography>
              <Chip
                label={`${selectedIds.length} / ${documents.length} selected`}
                size="small"
                color="primary"
                variant="outlined"
              />
            </Stack>

            <FormControlLabel
              control={
                <Checkbox
                  checked={allSelected}
                  indeterminate={selectedIds.length > 0 && !allSelected}
                  onChange={(e) => handleToggleSelectAll(e.target.checked)}
                  disabled={isExtracting || documents.length === 0}
                />
              }
              label={
                <Typography variant="body2" fontWeight={600}>
                  Select All Documents
                </Typography>
              }
            />
            <Divider sx={{ my: 1 }} />

            <Box sx={{ flexGrow: 1, maxHeight: 460, overflowY: 'auto', pr: 0.5 }}>
              {isLoading ? (
                <Box display="flex" justifyContent="center" py={4}>
                  <CircularProgress size={28} />
                </Box>
              ) : documents.length === 0 ? (
                <Alert severity="info">No approved documents available.</Alert>
              ) : (
                <Stack spacing={1}>
                  {documents.map((doc) => {
                    const isSelected = selectedIds.includes(doc.id);
                    const st = docStatuses[doc.id];
                    return (
                      <Box
                        key={doc.id}
                        onClick={() => !isExtracting && handleToggleDoc(doc.id)}
                        sx={{
                          p: 1.25,
                          borderRadius: 2.5,
                          cursor: isExtracting ? 'default' : 'pointer',
                          border: '1px solid',
                          borderColor: isSelected ? 'primary.main' : 'divider',
                          bgcolor: isSelected ? 'rgba(37, 99, 235, 0.08)' : 'transparent',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1,
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                          <Checkbox
                            size="small"
                            checked={isSelected}
                            disabled={isExtracting}
                            sx={{ p: 0.5 }}
                          />
                          <FileText size={16} />
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {doc.name}
                          </Typography>
                        </Stack>

                        <Stack direction="row" spacing={0.5} alignItems="center">
                          {st?.status === 'processing' && <CircularProgress size={16} />}
                          {st?.status === 'success' && (
                            <Tooltip title={`${st.count} deadline(s) found`}>
                              <CheckCircle2 size={16} color="#10B981" />
                            </Tooltip>
                          )}
                          {st?.status === 'error' && (
                            <>
                              <Tooltip title={st.error || 'Failed'}>
                                <XCircle size={16} color="#EF4444" />
                              </Tooltip>
                              <Tooltip title="Retry document">
                                <IconButton
                                  size="small"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRetryDoc(doc);
                                  }}
                                >
                                  <RefreshCw size={14} />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                        </Stack>
                      </Box>
                    );
                  })}
                </Stack>
              )}
            </Box>
          </Card>
        </Grid>

        {/* Right: Results Dashboard */}
        <Grid item xs={12} lg={8}>
          {/* KPI Row */}
          <Grid container spacing={2} sx={{ mb: 2.5 }}>
            {[
              { label: 'Docs Processed', value: processedCount, icon: Layers },
              { label: 'Total Deadlines', value: metrics.total, icon: Calendar },
              { label: 'Upcoming', value: metrics.upcoming, icon: Clock },
              { label: 'Overdue', value: metrics.overdue, icon: AlertTriangle },
              { label: 'High Priority', value: metrics.highPriority, icon: Sparkles },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <Grid item xs={6} sm={4} md={2.4} key={kpi.label}>
                  <Card sx={{ p: 2, textAlign: 'center' }}>
                    <Icon size={18} style={{ opacity: 0.75, marginBottom: 4 }} />
                    <Typography variant="h5" fontWeight={800}>
                      {kpi.value}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      {kpi.label}
                    </Typography>
                  </Card>
                </Grid>
              );
            })}
          </Grid>

          {/* Filter & Export Toolbar */}
          <Card sx={{ p: 2, mb: 2.5 }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={2}
              justifyContent="space-between"
              alignItems={{ xs: 'stretch', md: 'center' }}
            >
              <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
                <Filter size={16} />
                <FormControl size="small" sx={{ minWidth: 140 }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    label="Status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <MenuItem value="ALL">All Deadlines</MenuItem>
                    <MenuItem value="UPCOMING">Upcoming</MenuItem>
                    <MenuItem value="OVERDUE">Overdue</MenuItem>
                    <MenuItem value="HIGH">High Priority</MenuItem>
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ minWidth: 160 }}>
                  <InputLabel>Document</InputLabel>
                  <Select
                    label="Document"
                    value={docFilter}
                    onChange={(e) => setDocFilter(e.target.value)}
                  >
                    <MenuItem value="ALL">All Documents</MenuItem>
                    {documents.map((d) => (
                      <MenuItem key={d.id} value={d.name}>
                        {d.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControlLabel
                  control={
                    <Switch
                      size="small"
                      checked={groupByDoc}
                      onChange={(e) => setGroupByDoc(e.target.checked)}
                    />
                  }
                  label={<Typography variant="body2">Group by Doc</Typography>}
                />
              </Stack>

              <Stack direction="row" spacing={1} flexWrap="wrap">
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<FileSpreadsheet size={15} />}
                  disabled={filteredResults.length === 0}
                  onClick={handleExportExcel}
                >
                  Excel
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Download size={15} />}
                  disabled={filteredResults.length === 0}
                  onClick={handleExportPDF}
                >
                  PDF
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Download size={15} />}
                  disabled={filteredResults.length === 0}
                  onClick={handleExportCSV}
                >
                  CSV
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Copy size={15} />}
                  disabled={filteredResults.length === 0}
                  onClick={handleCopyAll}
                >
                  Copy
                </Button>
              </Stack>
            </Stack>
          </Card>

          {/* Consolidated Results Table */}
          <Card sx={{ p: 2 }}>
            {filteredResults.length === 0 ? (
              <Box sx={{ py: 6, textAlign: 'center' }}>
                <Calendar size={36} style={{ opacity: 0.35, marginBottom: 8 }} />
                <Typography variant="subtitle1" fontWeight={700}>
                  {isExtracting
                    ? 'Scanning documents for deadlines...'
                    : 'No deadlines to display'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Click "Extract Deadlines" to scan all approved documents.
                </Typography>
              </Box>
            ) : groupByDoc ? (
              <Stack spacing={3}>
                {Object.entries(groupedResults).map(([docName, items]) => (
                  <Box key={docName}>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                      {docName} ({items.length})
                    </Typography>
                    {renderTable(items)}
                  </Box>
                ))}
              </Stack>
            ) : (
              renderTable(filteredResults)
            )}
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DeadlineExtractor;
