import { useCallback, useEffect, useRef, useState } from 'react';

export const formatElapsedTime = (milliseconds) => {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

const useOperationTimer = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [progress, setProgress] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [completedInMs, setCompletedInMs] = useState(null);

  const startedAtRef = useRef(null);
  const intervalRef = useRef(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const start = useCallback((initialMessage = 'Processing...') => {
    clearTimer();
    const now = Date.now();
    startedAtRef.current = now;
    setElapsedMs(0);
    setCompletedInMs(null);
    setProgress(null);
    setError('');
    setMessage(initialMessage);
    setStatus('running');
    setIsRunning(true);

    intervalRef.current = window.setInterval(() => {
      if (startedAtRef.current !== null) {
        setElapsedMs(Date.now() - startedAtRef.current);
      }
    }, 250);
  }, [clearTimer]);

  const updateStatus = useCallback((nextMessage, nextProgress = null) => {
    setMessage(nextMessage);
    if (typeof nextProgress === 'number') {
      setProgress(Math.max(0, Math.min(100, nextProgress)));
    }
  }, []);

  const finish = useCallback((completionMessage = 'Operation completed.') => {
    clearTimer();
    const duration = startedAtRef.current === null ? elapsedMs : Date.now() - startedAtRef.current;
    setElapsedMs(duration);
    setCompletedInMs(duration);
    setProgress(100);
    setMessage(completionMessage);
    setStatus('success');
    setIsRunning(false);
  }, [clearTimer, elapsedMs]);

  const fail = useCallback((failureMessage = 'Operation failed.') => {
    clearTimer();
    const duration = startedAtRef.current === null ? elapsedMs : Date.now() - startedAtRef.current;
    setElapsedMs(duration);
    setCompletedInMs(duration);
    setError(failureMessage);
    setMessage(failureMessage);
    setStatus('error');
    setIsRunning(false);
  }, [clearTimer, elapsedMs]);

  const reset = useCallback(() => {
    clearTimer();
    startedAtRef.current = null;
    setElapsedMs(0);
    setCompletedInMs(null);
    setProgress(null);
    setError('');
    setMessage('');
    setStatus('idle');
    setIsRunning(false);
  }, [clearTimer]);

  return {
    isRunning,
    status,
    elapsedMs,
    progress,
    message,
    error,
    completedInMs,
    start,
    updateStatus,
    finish,
    fail,
    reset,
  };
};

export default useOperationTimer;
