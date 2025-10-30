'use client';

/**
 * YamlViewer Component
 * YAML 뷰어 컴포넌트
 * 
 * Displays merged YAML content with collapsible sections
 * 병합된 YAML 내용을 접기/펴기 가능한 섹션으로 표시
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { MergedYaml } from '@/lib/types';

interface YamlViewerProps {
  mergedData: MergedYaml | null;
  yamlContent: string;
}

export function YamlViewer({ mergedData, yamlContent }: YamlViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(yamlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!mergedData) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>YAML Preview</CardTitle>
          <CardDescription>Add sources and click merge to see results</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <p>No merged data available</p>
            <p className="text-sm mt-2">Add Swagger sources and merge them to see the output</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const servicesCount = Object.keys(mergedData.services).length;
  const actionsCount = Object.values(mergedData.serviceActions).reduce(
    (sum, actions) => sum + Object.keys(actions).length,
    0
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>YAML Preview</CardTitle>
            <CardDescription>
              {servicesCount} service{servicesCount !== 1 ? 's' : ''}, {actionsCount} action
              {actionsCount !== 1 ? 's' : ''}
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            {copied ? 'Copied!' : 'Copy'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" defaultValue={['services', 'serviceActions', 'swaggerPath']} className="w-full">
          {/* Services Section */}
          <AccordionItem value="services">
            <AccordionTrigger className="text-lg font-semibold">
              services ({servicesCount})
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                {Object.entries(mergedData.services).map(([frameworkName, service]) => (
                  <Accordion type="single" collapsible key={frameworkName}>
                    <AccordionItem value={frameworkName}>
                      <AccordionTrigger className="text-base font-medium">
                        {frameworkName}
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-2 pl-4 border-l-2 border-muted">
                          <div className="flex">
                            <span className="text-muted-foreground w-32">version:</span>
                            <span className="font-mono">{service.version}</span>
                          </div>
                          <div className="flex">
                            <span className="text-muted-foreground w-32">baseurl:</span>
                            <span className="font-mono">{service.baseurl}</span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-muted-foreground">auth:</span>
                            <div className="pl-4 space-y-1 mt-1">
                              <div className="flex">
                                <span className="text-muted-foreground w-28">type:</span>
                                <span className="font-mono">{service.auth.type}</span>
                              </div>
                              {service.auth.username && (
                                <div className="flex">
                                  <span className="text-muted-foreground w-28">username:</span>
                                  <span className="font-mono">{service.auth.username}</span>
                                </div>
                              )}
                              {service.auth.password && (
                                <div className="flex">
                                  <span className="text-muted-foreground w-28">password:</span>
                                  <span className="font-mono">***</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Service Actions Section */}
          <AccordionItem value="serviceActions">
            <AccordionTrigger className="text-lg font-semibold">
              serviceActions ({actionsCount})
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4">
                {Object.entries(mergedData.serviceActions).map(([frameworkName, actions]) => {
                  const actionCount = Object.keys(actions).length;
                  return (
                    <Accordion type="single" collapsible key={frameworkName}>
                      <AccordionItem value={frameworkName}>
                        <AccordionTrigger className="text-base font-medium">
                          {frameworkName} ({actionCount})
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-3">
                            {Object.entries(actions).map(([operationId, action]) => (
                              <div
                                key={operationId}
                                className="pl-4 border-l-2 border-muted space-y-1"
                              >
                                <div className="font-medium text-sm">{operationId}:</div>
                                <div className="pl-4 space-y-1 text-sm">
                                  <div className="flex">
                                    <span className="text-muted-foreground w-32">method:</span>
                                    <span className="font-mono font-semibold">{action.method}</span>
                                  </div>
                                  <div className="flex">
                                    <span className="text-muted-foreground w-32">resourcePath:</span>
                                    <span className="font-mono">{action.resourcePath}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Swagger Path Section */}
          {mergedData.swaggerPath && Object.keys(mergedData.swaggerPath).length > 0 && (
            <AccordionItem value="swaggerPath">
              <AccordionTrigger className="text-lg font-semibold">
                swaggerPath ({Object.keys(mergedData.swaggerPath).length})
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  {Object.entries(mergedData.swaggerPath).map(([frameworkName, path]) => (
                    <div key={frameworkName} className="pl-4 border-l-2 border-muted space-y-1">
                      <div className="font-medium text-sm">{frameworkName}:</div>
                      <div className="pl-4 text-sm">
                        <span className="font-mono text-muted-foreground">{path}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>

        {/* Raw YAML */}
        <div className="mt-6">
          <h4 className="text-sm font-semibold mb-2">Raw YAML</h4>
          <pre className="p-4 bg-muted rounded-lg overflow-x-auto text-sm font-mono">
            {yamlContent}
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}

