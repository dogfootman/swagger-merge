'use client';

/**
 * SwaggerInput Component
 * Swagger 입력 컴포넌트
 * 
 * Provides interface for adding Swagger sources via URL, file upload, or direct text input
 * URL, 파일 업로드 또는 직접 텍스트 입력을 통해 Swagger 소스를 추가하는 인터페이스 제공
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SwaggerSourceInput, InputMethod, AuthType } from '@/lib/types';
import { validateSwaggerInput, parseSwaggerSource } from '@/lib/swaggerParser';

interface SwaggerInputProps {
  onAdd: (source: any) => void;
  onLoadYaml?: (file: File) => void;
}

export function SwaggerInput({ onAdd, onLoadYaml }: SwaggerInputProps) {
  const [inputMethod, setInputMethod] = useState<InputMethod>('url');
  const [frameworkName, setFrameworkName] = useState('');
  const [version, setVersion] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [authType, setAuthType] = useState<AuthType>('none');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [textContent, setTextContent] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setFrameworkName('');
    setVersion('');
    setBaseUrl('');
    setAuthType('none');
    setUsername('');
    setPassword('');
    setUrl('');
    setFile(null);
    setTextContent('');
    setError('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setFile(files[0]);
    }
  };

  const handleAdd = async () => {
    setError('');
    setLoading(true);

    try {
      const input: SwaggerSourceInput = {
        frameworkName,
        version,
        baseUrl,
        auth: {
          type: authType,
          username: authType === 'basic' ? username : undefined,
          password: authType === 'basic' ? password : undefined,
        },
        inputMethod,
        url: inputMethod === 'url' ? url : undefined,
        file: inputMethod === 'file' ? file || undefined : undefined,
        content: inputMethod === 'text' ? textContent : undefined,
      };

      // Validate input
      const validationError = validateSwaggerInput(input);
      if (validationError) {
        setError(validationError);
        setLoading(false);
        return;
      }

      // Parse Swagger source
      const parsedSource = await parseSwaggerSource(input);
      
      // Add to list
      onAdd(parsedSource);
      
      // Reset form
      resetForm();
    } catch (err: any) {
      setError(err.message || 'Failed to parse Swagger source');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Add Swagger Source</CardTitle>
        <CardDescription>
          Add a new Swagger/OpenAPI specification to merge
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Framework Information */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Framework Name *</label>
          <Input
            placeholder="e.g., UserService"
            value={frameworkName}
            onChange={(e) => setFrameworkName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Version *</label>
            <Input
              placeholder="e.g., 1.0.0"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Base URL *</label>
            <Input
              placeholder="e.g., https://api.example.com"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
            />
          </div>
        </div>

        {/* Authentication */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Authentication Type</label>
          <select
            className="w-full px-3 py-2 border rounded-md"
            value={authType}
            onChange={(e) => setAuthType(e.target.value as AuthType)}
          >
            <option value="none">None</option>
            <option value="basic">Basic Auth</option>
            <option value="bearer">Bearer Token</option>
            <option value="apiKey">API Key</option>
          </select>
        </div>

        {authType === 'basic' && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Username</label>
              <Input
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Password</label>
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Input Method Tabs */}
        <Tabs value={inputMethod} onValueChange={(v) => setInputMethod(v as InputMethod)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="url">URL</TabsTrigger>
            <TabsTrigger value="file">File</TabsTrigger>
            <TabsTrigger value="text">Text</TabsTrigger>
          </TabsList>

          <TabsContent value="url" className="space-y-2">
            <label className="text-sm font-medium">Swagger URL *</label>
            <Input
              placeholder="https://api.example.com/swagger.json"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </TabsContent>

          <TabsContent value="file" className="space-y-2">
            <label className="text-sm font-medium">Upload Swagger File *</label>
            <Input
              type="file"
              accept=".json,.yaml,.yml"
              onChange={handleFileChange}
            />
            {file && <p className="text-sm text-muted-foreground">Selected: {file.name}</p>}
          </TabsContent>

          <TabsContent value="text" className="space-y-2">
            <label className="text-sm font-medium">Paste Swagger Content *</label>
            <Textarea
              placeholder="Paste your Swagger/OpenAPI JSON or YAML here..."
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              rows={10}
              className="font-mono text-sm"
            />
          </TabsContent>
        </Tabs>

        {/* Error Message */}
        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
            {error}
          </div>
        )}

        {/* Add Button */}
        <Button
          onClick={handleAdd}
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Adding...' : 'Add'}
        </Button>

        {/* Load from api.yaml */}
        {onLoadYaml && (
          <>
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Load from api.yaml</label>
              <Input
                type="file"
                accept=".yaml,.yml"
                onChange={(e) => {
                  const files = e.target.files;
                  if (files && files.length > 0) {
                    onLoadYaml(files[0]);
                    e.target.value = ''; // Reset input
                  }
                }}
              />
              <p className="text-xs text-muted-foreground">
                Load previously merged api.yaml to automatically add sources
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

