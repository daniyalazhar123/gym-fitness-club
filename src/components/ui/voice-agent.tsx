'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

type ConnectionState = 'disconnected' | 'connecting' | 'listening' | 'speaking' | 'error';

export function VoiceAgent() {
  const [connectionState, setConnectionState] = React.useState<ConnectionState>('disconnected');
  const [isSupported, setIsSupported] = React.useState(true);
  const vapiRef = React.useRef<unknown>(null);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsSupported(
      typeof navigator !== 'undefined' &&
      navigator.mediaDevices &&
      typeof navigator.mediaDevices.getUserMedia === 'function'
    );
  }, []);

  /**
   * SECURITY: The Vapi secret key is NEVER exposed to the client.
   * The browser SDK connects with the PUBLIC key (NEXT_PUBLIC_VAPI_PUBLIC_KEY),
   * which is explicitly safe to expose and limited in scope.
   * A server-side rate-limited gate exists at /api/vapi/session for a future
   * session-token flow, but the Web SDK does not require it today.
   */
  const loadVapi = React.useCallback(async () => {
    if (vapiRef.current) return vapiRef.current;

    // Use the PUBLIC key (not secret) — this is explicitly safe to expose.
    // If only a secret key exists, the server-side route handles auth.
    const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY;
    const agentId = process.env.NEXT_PUBLIC_VAPI_AGENT_ID;

    if (!publicKey || !agentId) {
      console.warn('Vapi public key or agent ID not configured');
      return null;
    }

    try {
      const mod = await import('@vapi-ai/web');
      const Vapi = mod.default || mod;
      const instance = new (Vapi as new (key: string) => unknown)(publicKey);
      vapiRef.current = instance;
      return instance;
    } catch (err) {
      console.error('Failed to load Vapi SDK:', err);
      return null;
    }
  }, []);

  const startCall = React.useCallback(async () => {
    const vapi = await loadVapi();
    if (!vapi) {
      setConnectionState('error');
      setTimeout(() => setConnectionState('disconnected'), 2000);
      return;
    }

    const agentId = process.env.NEXT_PUBLIC_VAPI_AGENT_ID;
    setConnectionState('connecting');

    try {
      const instance = vapi as {
        on: (event: string, cb: (msg?: unknown) => void) => void;
        start: (config: { assistantId: string }) => Promise<void>;
        stop: () => Promise<void>;
      };

      instance.on('call-start', () => setConnectionState('listening'));
      instance.on('speech-start', () => setConnectionState('speaking'));
      instance.on('speech-end', () => setConnectionState('listening'));
      instance.on('call-end', () => setConnectionState('disconnected'));
      instance.on('error', () => {
        setConnectionState('error');
        setTimeout(() => setConnectionState('disconnected'), 2000);
      });

      await instance.start({ assistantId: agentId! });
    } catch (err) {
      console.error('Failed to start Vapi call:', err);
      setConnectionState('error');
      setTimeout(() => setConnectionState('disconnected'), 2000);
    }
  }, [loadVapi]);

  const stopCall = React.useCallback(async () => {
    const vapi = vapiRef.current;
    if (!vapi) return;

    try {
      const instance = vapi as { stop: () => Promise<void> };
      await instance.stop();
    } catch (err) {
      console.error('Failed to stop Vapi call:', err);
    }
    setConnectionState('disconnected');
  }, []);

  const toggleCall = () => {
    if (connectionState === 'disconnected' || connectionState === 'error') {
      startCall();
    } else {
      stopCall();
    }
  };

  React.useEffect(() => {
    return () => {
      if (vapiRef.current) {
        const instance = vapiRef.current as { stop: () => Promise<void> };
        instance.stop().catch(() => undefined);
      }
    };
  }, []);

  if (!isSupported) return null;

  const isActive = connectionState !== 'disconnected' && connectionState !== 'error';
  const isListening = connectionState === 'listening';
  const isSpeaking = connectionState === 'speaking';
  const isConnecting = connectionState === 'connecting';
  const isError = connectionState === 'error';

  return (
    <div className="fixed bottom-6 left-4 sm:left-6 z-30 [html[data-cookie-banner=open]_&]:bottom-[var(--cookie-banner-offset,296px)] flex flex-col items-start gap-3 transition-all">
      <AnimatePresence>
        {(isActive || isError) && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="glass-card metallic-border-subtle rounded-2xl px-4 py-3 shadow-[var(--shadow-xl)] max-w-[200px]"
          >
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'w-2 h-2 rounded-full',
                  isListening && 'bg-accent animate-pulse',
                  isSpeaking && 'bg-primary animate-pulse',
                  isConnecting && 'bg-warning animate-pulse',
                  isError && 'bg-destructive'
                )}
              />
              <span className="text-xs text-muted-foreground font-medium">
                {isConnecting && 'Connecting...'}
                {isListening && 'Listening...'}
                {isSpeaking && 'Speaking...'}
                {isError && 'Connection failed'}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative">
        {(isListening || isSpeaking) && (
          <>
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-primary/40"
              animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.span
              className="absolute inset-0 rounded-full border-2 border-primary/30"
              animate={{ scale: [1, 1.8, 1], opacity: [0.4, 0, 0.4] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            />
          </>
        )}

        <motion.button
          onClick={toggleCall}
          className={cn(
            'relative w-14 h-14 rounded-full flex items-center justify-center shadow-[var(--shadow-xl)] transition-colors focus-ring',
            isActive
              ? 'bg-primary text-primary-foreground'
              : isError
                ? 'bg-destructive text-white'
                : 'bg-background border border-border text-foreground hover:bg-muted'
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          aria-label={isActive ? 'End voice call' : 'Start voice assistant'}
          aria-expanded={isActive}
        >
          {isActive ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          )}
        </motion.button>
      </div>
    </div>
  );
}
