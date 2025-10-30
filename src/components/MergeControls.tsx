'use client';

/**
 * MergeControls Component
 * 병합 제어 컴포넌트
 * 
 * Provides merge and download functionality
 * 병합 및 다운로드 기능 제공
 */

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface MergeControlsProps {
  sourcesCount: number;
  hasMergedData: boolean;
  onMerge: () => void;
  onDownload: () => void;
  loading?: boolean;
}

export function MergeControls({
  sourcesCount,
  hasMergedData,
  onMerge,
  onDownload,
  loading = false,
}: MergeControlsProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={onMerge}
            disabled={sourcesCount === 0 || loading}
            className="flex-1"
            size="lg"
          >
            {loading ? 'Merging...' : 'Merge'}
          </Button>
          <Button
            onClick={onDownload}
            disabled={!hasMergedData || loading}
            variant="secondary"
            className="flex-1"
            size="lg"
          >
            Download api.yaml
          </Button>
        </div>
        <p className="text-sm text-muted-foreground mt-3 text-center">
          {sourcesCount === 0
            ? 'Add at least one Swagger source to merge'
            : !hasMergedData
            ? 'Click Merge to generate YAML'
            : 'Ready to download'}
        </p>
      </CardContent>
    </Card>
  );
}

