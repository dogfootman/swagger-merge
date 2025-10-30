'use client';

/**
 * Main page for Swagger Merge Tool
 * Swagger 병합 도구 메인 페이지
 * 
 * Integrates all components and manages application state
 * 모든 컴포넌트를 통합하고 애플리케이션 상태를 관리
 */

import { useState } from 'react';
import { SwaggerInput } from '@/components/SwaggerInput';
import { SwaggerList } from '@/components/SwaggerList';
import { YamlViewer } from '@/components/YamlViewer';
import { MergeControls } from '@/components/MergeControls';
import { SwaggerSource, MergedYaml } from '@/lib/types';
import { generateMergedYaml, mergeSwaggerSources, downloadYamlFile } from '@/lib/swaggerMerger';
import { parseApiYaml, parseSwaggerSource } from '@/lib/swaggerParser';

export default function Home() {
  const [sources, setSources] = useState<SwaggerSource[]>([]);
  const [mergedData, setMergedData] = useState<MergedYaml | null>(null);
  const [yamlContent, setYamlContent] = useState('');
  const [merging, setMerging] = useState(false);

  const handleAddSource = (source: SwaggerSource) => {
    setSources((prev) => [...prev, source]);
  };

  const handleUpdateSource = (id: string, updated: Partial<SwaggerSource>) => {
    setSources((prev) =>
      prev.map((source) =>
        source.id === id ? { ...source, ...updated } : source
      )
    );
    // Clear merged data when sources are updated
    setMergedData(null);
    setYamlContent('');
  };

  const handleDeleteSource = (id: string) => {
    setSources((prev) => prev.filter((source) => source.id !== id));
    // Clear merged data when sources are deleted
    setMergedData(null);
    setYamlContent('');
  };

  const handleMerge = () => {
    if (sources.length === 0) {
      return;
    }

    setMerging(true);
    try {
      const merged = mergeSwaggerSources(sources);
      const yaml = generateMergedYaml(sources);
      setMergedData(merged);
      setYamlContent(yaml);
    } catch (error: any) {
      console.error('Merge error:', error);
      alert(`Failed to merge: ${error.message}`);
    } finally {
      setMerging(false);
    }
  };

  const handleDownload = () => {
    if (!yamlContent) {
      return;
    }

    try {
      downloadYamlFile(yamlContent, 'api.yaml');
    } catch (error: any) {
      console.error('Download error:', error);
      alert(`Failed to download: ${error.message}`);
    }
  };

  const handleLoadYaml = async (file: File) => {
    try {
      const text = await file.text();
      const { sources: loadedSources } = await parseApiYaml(text);

      // Parse each source and add to list
      for (const input of loadedSources) {
        try {
          const source = await parseSwaggerSource(input);
          setSources(prev => [...prev, source]);
        } catch (error: any) {
          console.error(`Failed to load ${input.frameworkName}:`, error);
          alert(`Failed to load ${input.frameworkName}: ${error.message}`);
        }
      }
    } catch (error: any) {
      console.error('Load YAML error:', error);
      alert(`Failed to load api.yaml: ${error.message}`);
    }
  };

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">Swagger Merge Tool</h1>
          <p className="text-muted-foreground mt-2">
            Merge multiple Swagger/OpenAPI specifications into a single YAML file
          </p>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Panel - Input and List */}
          <div className="lg:col-span-2 space-y-6">
            <SwaggerInput onAdd={handleAddSource} onLoadYaml={handleLoadYaml} />
            <SwaggerList
              sources={sources}
              onUpdate={handleUpdateSource}
              onDelete={handleDeleteSource}
            />
            <MergeControls
              sourcesCount={sources.length}
              hasMergedData={mergedData !== null}
              onMerge={handleMerge}
              onDownload={handleDownload}
              loading={merging}
            />
          </div>

          {/* Right Panel - YAML Viewer */}
          <div className="lg:col-span-3">
            <YamlViewer mergedData={mergedData} yamlContent={yamlContent} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>Swagger Merge Tool - Built with Next.js, shadcn/ui, and Tailwind CSS</p>
        </div>
      </footer>
    </main>
  );
}

