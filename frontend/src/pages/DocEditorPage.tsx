import { useEffect, useMemo, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { docService, type Doc } from '@/services/docService';

// Use Quill via CDN to keep it minimal without adding npm deps
declare global {
  interface Window {
    Quill: any;
  }
}

function loadQuill(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.Quill) return resolve();
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdelivr.net/npm/quill@1.3.7/dist/quill.snow.css';
    document.head.appendChild(link);
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/quill@1.3.7/dist/quill.min.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Quill'));
    document.body.appendChild(script);
  });
}

async function loadSocketIo(): Promise<void> {
  return new Promise((resolve, reject) => {
    if ((window as any).io) return resolve();
    const script = document.createElement('script');
    script.src = 'https://cdn.socket.io/4.7.5/socket.io.min.js';
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load socket.io')); 
    document.body.appendChild(script);
  });
}

export function DocEditorPage() {
  const docId = useMemo(() => Number(window.location.pathname.split('/').pop()), []);
  const [doc, setDoc] = useState<Doc | null>(null);
  const [shareUrl, setShareUrl] = useState<string>('');
  const editorRef = useRef<any>(null);
  const editorElRef = useRef<HTMLDivElement | null>(null);

  const socketRef = useRef<any>(null);

  useEffect(() => {
    setShareUrl(`${location.origin}/docs/${String(docId)}`);
  }, [docId]);

  useEffect(() => {
    void (async () => {
      await loadQuill();
      await loadSocketIo();
      const d = await docService.get(docId).catch(() => null);
      setDoc(d);
      const Quill = window.Quill;
      if (editorElRef.current) {
        editorRef.current = new Quill(editorElRef.current, {
          theme: 'snow',
          modules: { toolbar: [['bold', 'italic', 'underline'], [{ header: [1, 2, false] }], ['link', 'code-block']] },
        });
        if (d) {
          editorRef.current.setText(d.content ?? '');
        }
        editorRef.current.on('text-change', () => {
          const content: string = editorRef.current.getText();
          if (socketRef.current) {
            socketRef.current.emit('doc.update', { docId, content, version: d?.version });
          }
        });
      }

      const baseUrl = (import.meta.env['VITE_API_URL'] as string | undefined) ?? location.origin;
      socketRef.current = (window as any).io(baseUrl, { transports: ['websocket'] });
      socketRef.current.emit('doc.join', { docId });
      socketRef.current.on('doc.state', (data: any) => {
        if (editorRef.current && typeof data?.content === 'string') {
          editorRef.current.setText(data.content);
        }
      });
      socketRef.current.on('doc.update', (data: any) => {
        if (editorRef.current && typeof data?.content === 'string') {
          editorRef.current.setText(data.content);
        }
      });
    })();
  }, [docId]);

  return (
    <div className="container mx-auto p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Input value={doc?.title ?? ''} readOnly className="max-w-sm" />
        <Button onClick={() => navigator.clipboard.writeText(shareUrl)}>Copy Share Link</Button>
      </div>
      <Card>
        <CardContent>
          <div ref={editorElRef} style={{ minHeight: 400 }} />
        </CardContent>
      </Card>
    </div>
  );
}

