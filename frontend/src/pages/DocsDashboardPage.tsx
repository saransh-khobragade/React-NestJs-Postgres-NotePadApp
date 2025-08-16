import { useEffect, useState } from 'react';
import { docService, type Doc } from '@/services/docService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export function DocsDashboardPage() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [title, setTitle] = useState('');

  useEffect(() => {
    void (async () => {
      const list = await docService.list();
      setDocs(list);
    })();
  }, []);

  const createDoc = async () => {
    if (!title.trim()) return;
    const doc = await docService.create(title.trim());
    window.location.href = `/docs/${String(doc.id)}`;
  };

  return (
    <div className="container mx-auto p-4 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create new document</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <Button onClick={createDoc}>Create</Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {docs.map((d) => (
          <Card key={d.id} className="cursor-pointer" onClick={() => (window.location.href = `/docs/${String(d.id)}`)}>
            <CardHeader>
              <CardTitle className="truncate">{d.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">Updated {new Date(d.updatedAt).toLocaleString()}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

