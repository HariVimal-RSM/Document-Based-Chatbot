import React, { useState } from 'react';
import api from '../../services/api';
import {
  Box,
  Card,
  Typography,
  Grid,
  Button,
  TextField,
  CircularProgress,
  Paper,
  Divider
} from '@mui/material';
import {
  ElectricalServices as CircuitIcon,
  Psychology as AiIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import OperationLoader from '../../components/common/OperationLoader';
import useOperationTimer from '../../hooks/useOperationTimer';

const MarkdownRenderer = ({ content }) => {
  if (!content) return null;

  const lines = content.split('\n');
  const renderedElements = [];

  const parseInline = (text) => {
    let html = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    // Match bold **text**
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong style="font-weight: 700; color: #1E293B;">$1</strong>');
    // Match inline code `code`
    html = html.replace(/`(.*?)`/g, '<code style="background-color: rgba(0,0,0,0.05); padding: 2px 4px; border-radius: 4px; font-family: monospace; font-size: 0.9em; color: #E11D48;">$1</code>');
    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Horizontal Rule/Divider
    if (line.match(/^={3,}$/) || line.match(/^-{3,}$/)) {
      renderedElements.push(<Divider key={`div-${i}`} sx={{ my: 2 }} />);
      continue;
    }

    // Headers
    if (line.startsWith('# ')) {
      renderedElements.push(
        <Typography key={i} variant="h5" sx={{ fontWeight: 800, mt: 3, mb: 1.5, color: 'text.primary', fontFamily: 'Poppins' }}>
          {parseInline(line.substring(2))}
        </Typography>
      );
      continue;
    }
    if (line.startsWith('## ')) {
      renderedElements.push(
        <Typography key={i} variant="h6" sx={{ fontWeight: 750, mt: 2.5, mb: 1.25, color: 'text.primary', fontFamily: 'Poppins' }}>
          {parseInline(line.substring(3))}
        </Typography>
      );
      continue;
    }
    if (line.startsWith('### ')) {
      renderedElements.push(
        <Typography key={i} variant="subtitle1" sx={{ fontWeight: 700, mt: 2, mb: 1, color: 'primary.main', fontFamily: 'Poppins' }}>
          {parseInline(line.substring(4))}
        </Typography>
      );
      continue;
    }

    // Bullet points
    if (line.startsWith('* ') || line.startsWith('- ')) {
      const cleanLine = line.substring(2);
      renderedElements.push(
        <Box key={i} display="flex" alignItems="flex-start" gap={1.5} my={0.75} pl={1}>
          <Box sx={{ minWidth: 6, height: 6, borderRadius: '50%', bgcolor: 'primary.main', mt: 1.1 }} />
          <Typography variant="body2" sx={{ lineHeight: 1.7, color: 'text.secondary' }}>
            {parseInline(cleanLine)}
          </Typography>
        </Box>
      );
      continue;
    }

    // Numbered lists
    const numberedMatch = line.match(/^(\d+)\.\s+(.*)/);
    if (numberedMatch) {
      const num = numberedMatch[1];
      const rest = numberedMatch[2];
      renderedElements.push(
        <Box key={i} display="flex" alignItems="flex-start" gap={1.5} my={0.75} pl={1}>
          <Typography variant="body2" sx={{ fontWeight: 700, color: 'primary.main', minWidth: 16 }}>
            {num}.
          </Typography>
          <Typography variant="body2" sx={{ lineHeight: 1.7, color: 'text.secondary' }}>
            {parseInline(rest)}
          </Typography>
        </Box>
      );
      continue;
    }

    // Regular paragraphs
    if (line === '') {
      renderedElements.push(<Box key={i} sx={{ height: 12 }} />);
    } else {
      renderedElements.push(
        <Typography key={i} variant="body2" sx={{ lineHeight: 1.7, mb: 1.5, color: 'text.secondary' }}>
          {parseInline(line)}
        </Typography>
      );
    }
  }

  return <Box>{renderedElements}</Box>;
};

const CircuitAnalyzer = () => {
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [question, setQuestion] = useState('Identify all electrical components, connections, signal paths, and summarize the overall functional operation of this schematic diagram.');
  const [answer, setAnswer] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const analysisTimer = useOperationTimer();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFilePreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!file || !question.trim()) return;

    setAnalyzing(true);
    setAnswer('');
    analysisTimer.start('Analyzing circuit components and connections...');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('question', question);

    try {
      const res = await api.post('/api/ai/circuit-analysis', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setAnswer(res.data.answer);
      analysisTimer.finish('Circuit analysis completed successfully.');
      toast.success('Circuit diagram analyzed successfully.');
    } catch (err) {
      const message = 'Circuit analysis failed: ' + (err.response?.data?.message || err.message);
      analysisTimer.fail(message);
      toast.error(message);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <Box sx={{ animation: 'fadeIn 0.5s ease' }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: '-1px' }}>
          AI Intelligent Circuit Schematic Analyzer
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Explain electronic/electrical schematics, component nodes, and device functions using local Qwen VL model
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left: Upload and Prompt */}
        <Grid item xs={12} md={5}>
          <Card sx={{ p: 3, height: '70vh', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Schematic Image
            </Typography>
            
            <Button
              variant="outlined"
              component="label"
              sx={{ py: filePreview ? 1 : 6, borderStyle: 'dashed', borderWidth: 2, display: 'flex', flexDirection: 'column', gap: 1 }}
            >
              {filePreview ? (
                <img src={filePreview} alt="Upload preview" style={{ maxWidth: '100%', maxHeight: '20vh', borderRadius: 8 }} />
              ) : (
                <>
                  <CircuitIcon sx={{ fontSize: 32 }} />
                  Select Schematic Image
                </>
              )}
              <input type="file" hidden accept="image/*" onChange={handleFileChange} />
            </Button>

            <TextField
              label="Schematic Questions"
              multiline
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about active components, feedback loops, or voltage rails..."
            />

            <Button
              variant="contained"
              onClick={handleAnalyze}
              disabled={!file || !question.trim() || analyzing}
              sx={{ py: 1.25, mt: 'auto', background: 'linear-gradient(135deg, #4F46E5 0%, #06B6D4 100%)' }}
            >
              {analyzing ? <CircularProgress size={24} color="inherit" /> : 'Run Circuit Explanation'}
            </Button>
          </Card>
        </Grid>

        {/* Right: Explanation output */}
        <Grid item xs={12} md={7}>
          <Card sx={{ height: '70vh', display: 'flex', flexDirection: 'column', p: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <AiIcon color="primary" /> Circuit Analysis & Observations
            </Typography>
            <Divider />

            <Box sx={{ flexGrow: 1, overflowY: 'auto', mt: 2 }}>
              {analyzing ? (
                <OperationLoader
                  title="Circuit Analysis"
                  status="running"
                  message={analysisTimer.message}
                  elapsedMs={analysisTimer.elapsedMs}
                  compact
                  centered
                />
              ) : !answer ? (
                <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" height="100%" color="text.secondary">
                  <CircuitIcon sx={{ fontSize: 48, opacity: 0.6, mb: 1.5 }} />
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>No Analysis Results</Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>Upload a schematic diagram on the left to extract operation logs.</Typography>
                </Box>
              ) : (
                <Paper variant="outlined" sx={{ p: 3, bgcolor: 'background.default', borderRadius: 3, minHeight: '85%' }}>
                  <MarkdownRenderer content={answer} />
                </Paper>
              )}
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CircuitAnalyzer;
