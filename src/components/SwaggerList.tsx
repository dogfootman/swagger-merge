'use client';

/**
 * SwaggerList Component
 * Swagger 목록 컴포넌트
 * 
 * Displays list of added Swagger sources with edit and delete functionality
 * 추가된 Swagger 소스 목록을 표시하고 편집 및 삭제 기능 제공
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SwaggerSource, AuthType } from '@/lib/types';

interface SwaggerListProps {
  sources: SwaggerSource[];
  onUpdate: (id: string, updated: Partial<SwaggerSource>) => void;
  onDelete: (id: string) => void;
}

export function SwaggerList({ sources, onUpdate, onDelete }: SwaggerListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<SwaggerSource>>({});

  const handleEdit = (source: SwaggerSource) => {
    setEditingId(source.id);
    setEditForm({
      frameworkName: source.frameworkName,
      version: source.version,
      baseUrl: source.baseUrl,
      auth: { ...source.auth },
    });
  };

  const handleSaveEdit = () => {
    if (editingId && editForm) {
      onUpdate(editingId, editForm);
      setEditingId(null);
      setEditForm({});
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  if (sources.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Swagger Sources</CardTitle>
          <CardDescription>No sources added yet</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            Add your first Swagger source using the form above
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Swagger Sources</CardTitle>
          <CardDescription>
            {sources.length} source{sources.length !== 1 ? 's' : ''} added
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sources.map((source) => (
              <div
                key={source.id}
                className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 space-y-1">
                    <h3 className="font-semibold text-lg">{source.frameworkName}</h3>
                    <p className="text-sm text-muted-foreground">
                      Version: {source.version}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Base URL: {source.baseUrl}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Auth: {source.auth.type}
                    </p>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(source)}
                    >
                      Change
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => onDelete(source.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={editingId !== null} onOpenChange={(open) => !open && handleCancelEdit()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Swagger Source</DialogTitle>
            <DialogDescription>
              Update the framework information (Swagger content cannot be changed)
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Framework Name</label>
              <Input
                value={editForm.frameworkName || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, frameworkName: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Version</label>
              <Input
                value={editForm.version || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, version: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Base URL</label>
              <Input
                value={editForm.baseUrl || ''}
                onChange={(e) =>
                  setEditForm({ ...editForm, baseUrl: e.target.value })
                }
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Authentication Type</label>
              <select
                className="w-full px-3 py-2 border rounded-md"
                value={editForm.auth?.type || 'none'}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    auth: { ...editForm.auth!, type: e.target.value as AuthType },
                  })
                }
              >
                <option value="none">None</option>
                <option value="basic">Basic Auth</option>
                <option value="bearer">Bearer Token</option>
                <option value="apiKey">API Key</option>
              </select>
            </div>

            {editForm.auth?.type === 'basic' && (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Username</label>
                  <Input
                    value={editForm.auth?.username || ''}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        auth: { ...editForm.auth!, username: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Password</label>
                  <Input
                    type="password"
                    value={editForm.auth?.password || ''}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        auth: { ...editForm.auth!, password: e.target.value },
                      })
                    }
                  />
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCancelEdit}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

