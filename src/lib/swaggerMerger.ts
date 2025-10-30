/**
 * Swagger merging utilities
 * Swagger 병합 유틸리티
 */

import yaml from 'js-yaml';
import { SwaggerSource, MergedYaml, ServiceInfo, ServiceAction, HttpMethod } from './types';

/**
 * Extract service information from Swagger source
 * Swagger 소스에서 서비스 정보 추출
 * 
 * @param source - Swagger source / Swagger 소스
 * @returns {ServiceInfo} Service information / 서비스 정보
 */
function extractServiceInfo(source: SwaggerSource): ServiceInfo {
  return {
    version: source.version,
    baseurl: source.baseUrl,
    auth: {
      type: source.auth.type,
      username: source.auth.username,
      password: source.auth.password,
    },
  };
}

/**
 * Extract Swagger path from source
 * 소스에서 Swagger 경로 추출
 * 
 * @param source - Swagger source / Swagger 소스
 * @returns {string} Swagger path (URL, file name, or "manual input") / Swagger 경로
 */
function extractSwaggerPath(source: SwaggerSource): string {
  if (source.originalInput.method === 'url') {
    return source.originalInput.url || 'unknown';
  } else if (source.originalInput.method === 'file') {
    return source.originalInput.fileName || 'unknown file';
  } else {
    return 'manual input';
  }
}

/**
 * Extract service actions (API endpoints) from Swagger content
 * Swagger 내용에서 서비스 액션(API 엔드포인트) 추출
 * 
 * @param swaggerContent - Parsed Swagger/OpenAPI object / 파싱된 Swagger/OpenAPI 객체
 * @returns {Object} Service actions keyed by operationId / operationId로 키가 지정된 서비스 액션
 */
function extractServiceActions(swaggerContent: any): { [operationId: string]: ServiceAction } {
  const actions: { [operationId: string]: ServiceAction } = {};

  if (!swaggerContent.paths) {
    return actions;
  }

  const paths = swaggerContent.paths;
  const httpMethods: HttpMethod[] = ['get', 'post', 'put', 'delete', 'patch', 'options', 'head'];

  // Iterate through all paths
  Object.keys(paths).forEach((path) => {
    const pathItem = paths[path];

    // Iterate through all HTTP methods for this path
    httpMethods.forEach((method) => {
      if (pathItem[method]) {
        const operation = pathItem[method];
        let operationId = operation.operationId;

        // Generate operationId if not present
        if (!operationId) {
          operationId = `${method}_${path.replace(/\//g, '_').replace(/[{}]/g, '')}`;
        }

        actions[operationId] = {
          method: method.toUpperCase(),
          resourcePath: path,
        };
      }
    });
  });

  return actions;
}

/**
 * Merge multiple Swagger sources into a single YAML structure
 * 여러 Swagger 소스를 하나의 YAML 구조로 병합
 * 
 * @param sources - Array of Swagger sources / Swagger 소스 배열
 * @returns {MergedYaml} Merged YAML structure / 병합된 YAML 구조
 */
export function mergeSwaggerSources(sources: SwaggerSource[]): MergedYaml {
  const merged: MergedYaml = {
    services: {},
    serviceActions: {},
    swaggerPath: {},
  };

  sources.forEach((source) => {
    const frameworkName = source.frameworkName;

    // Extract and add service info
    merged.services[frameworkName] = extractServiceInfo(source);

    // Extract and add service actions
    merged.serviceActions[frameworkName] = extractServiceActions(source.swaggerContent);

    // Extract and add swagger path
    merged.swaggerPath[frameworkName] = extractSwaggerPath(source);
  });

  return merged;
}

/**
 * Convert merged structure to YAML string
 * 병합된 구조를 YAML 문자열로 변환
 * 
 * @param merged - Merged YAML structure / 병합된 YAML 구조
 * @returns {string} YAML string / YAML 문자열
 */
export function convertToYamlString(merged: MergedYaml): string {
  try {
    return yaml.dump(merged, {
      indent: 2,
      lineWidth: 100,
      noRefs: true,
      sortKeys: false,
    });
  } catch (error: any) {
    throw new Error(`Failed to convert to YAML: ${error.message}`);
  }
}

/**
 * Merge Swagger sources and generate YAML string
 * Swagger 소스를 병합하고 YAML 문자열 생성
 * 
 * @param sources - Array of Swagger sources / Swagger 소스 배열
 * @returns {string} Generated YAML string / 생성된 YAML 문자열
 */
export function generateMergedYaml(sources: SwaggerSource[]): string {
  const merged = mergeSwaggerSources(sources);
  return convertToYamlString(merged);
}

/**
 * Download YAML content as a file
 * YAML 내용을 파일로 다운로드
 * 
 * @param yamlContent - YAML content string / YAML 내용 문자열
 * @param filename - Desired filename / 원하는 파일명
 */
export function downloadYamlFile(yamlContent: string, filename: string = 'api.yaml'): void {
  try {
    const blob = new Blob([yamlContent], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error: any) {
    throw new Error(`Failed to download YAML file: ${error.message}`);
  }
}

/**
 * Get statistics from merged data
 * 병합된 데이터에서 통계 정보 가져오기
 * 
 * @param merged - Merged YAML structure / 병합된 YAML 구조
 * @returns {Object} Statistics / 통계 정보
 */
export function getMergeStatistics(merged: MergedYaml): {
  totalServices: number;
  totalActions: number;
  actionsByService: { [key: string]: number };
} {
  const stats = {
    totalServices: Object.keys(merged.services).length,
    totalActions: 0,
    actionsByService: {} as { [key: string]: number },
  };

  Object.keys(merged.serviceActions).forEach((frameworkName) => {
    const actionsCount = Object.keys(merged.serviceActions[frameworkName]).length;
    stats.actionsByService[frameworkName] = actionsCount;
    stats.totalActions += actionsCount;
  });

  return stats;
}

