/**
 * Type definitions for Swagger Merge Tool
 * Swagger 병합 도구의 타입 정의
 */

/**
 * Input methods for Swagger source
 * Swagger 소스 입력 방식
 */
export type InputMethod = 'url' | 'file' | 'text';

/**
 * Authentication type
 * 인증 타입
 */
export type AuthType = 'none' | 'basic' | 'bearer' | 'apiKey';

/**
 * Authentication information
 * 인증 정보
 */
export interface AuthInfo {
  type: AuthType;
  username?: string;
  password?: string;
  token?: string;
  apiKey?: string;
}

/**
 * Swagger source input data
 * Swagger 소스 입력 데이터
 */
export interface SwaggerSourceInput {
  id?: string;
  frameworkName: string;
  version: string;
  baseUrl: string;
  auth: AuthInfo;
  inputMethod: InputMethod;
  url?: string;
  file?: File;
  content?: string;
}

/**
 * Parsed Swagger source with content
 * 파싱된 Swagger 소스 (내용 포함)
 */
export interface SwaggerSource {
  id: string;
  frameworkName: string;
  version: string;
  baseUrl: string;
  auth: AuthInfo;
  swaggerContent: any; // Parsed OpenAPI/Swagger object
  originalInput: {
    method: InputMethod;
    url?: string;
    fileName?: string;
  };
}

/**
 * Service information in merged YAML
 * 병합된 YAML의 서비스 정보
 */
export interface ServiceInfo {
  version: string;
  baseurl: string;
  auth: {
    type: string;
    username?: string;
    password?: string;
  };
}

/**
 * Service action (API endpoint) information
 * 서비스 액션(API 엔드포인트) 정보
 */
export interface ServiceAction {
  method: string;
  resourcePath: string;
}

/**
 * Merged YAML structure
 * 병합된 YAML 구조
 */
export interface MergedYaml {
  services: {
    [frameworkName: string]: ServiceInfo;
  };
  serviceActions: {
    [frameworkName: string]: {
      [operationId: string]: ServiceAction;
    };
  };
  swaggerPath: {
    [frameworkName: string]: string;
  };
}

/**
 * HTTP methods
 * HTTP 메서드
 */
export type HttpMethod = 'get' | 'post' | 'put' | 'delete' | 'patch' | 'options' | 'head';

/**
 * Path item from OpenAPI spec
 * OpenAPI 스펙의 경로 항목
 */
export interface PathItem {
  [method: string]: {
    operationId?: string;
    summary?: string;
    description?: string;
    [key: string]: any;
  };
}

/**
 * Error type for parsing/merging operations
 * 파싱/병합 작업의 에러 타입
 */
export interface SwaggerError {
  message: string;
  details?: string;
  source?: string;
}

/**
 * Parsed api.yaml result
 * 파싱된 api.yaml 결과
 */
export interface ParsedApiYaml {
  sources: SwaggerSourceInput[];
  mergedData: MergedYaml;
}

