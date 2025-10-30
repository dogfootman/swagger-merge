/**
 * Swagger parsing utilities
 * Swagger 파싱 유틸리티
 */

import SwaggerParser from '@apidevtools/swagger-parser';
import yaml from 'js-yaml';
import { SwaggerSource, SwaggerSourceInput, SwaggerError, ParsedApiYaml, MergedYaml, InputMethod } from './types';

/**
 * Parse Swagger content from URL
 * URL에서 Swagger 내용 파싱
 * 
 * @param url - Swagger specification URL / Swagger 스펙 URL
 * @returns {Promise<any>} Parsed Swagger object / 파싱된 Swagger 객체
 */
export async function parseSwaggerFromUrl(url: string): Promise<any> {
  try {
    const api = await SwaggerParser.validate(url);
    return api;
  } catch (error: any) {
    throw {
      message: 'Failed to parse Swagger from URL',
      details: error.message,
      source: url,
    } as SwaggerError;
  }
}

/**
 * Parse Swagger content from file
 * 파일에서 Swagger 내용 파싱
 * 
 * @param file - Swagger file (JSON or YAML) / Swagger 파일 (JSON 또는 YAML)
 * @returns {Promise<any>} Parsed Swagger object / 파싱된 Swagger 객체
 */
export async function parseSwaggerFromFile(file: File): Promise<any> {
  try {
    const text = await file.text();
    let content: any;

    // Try JSON first, then YAML
    try {
      content = JSON.parse(text);
    } catch {
      content = yaml.load(text);
    }

    // Validate the parsed content
    const api = await SwaggerParser.validate(content);
    return api;
  } catch (error: any) {
    throw {
      message: 'Failed to parse Swagger from file',
      details: error.message,
      source: file.name,
    } as SwaggerError;
  }
}

/**
 * Parse Swagger content from text
 * 텍스트에서 Swagger 내용 파싱
 * 
 * @param text - Swagger specification text (JSON or YAML) / Swagger 스펙 텍스트 (JSON 또는 YAML)
 * @returns {Promise<any>} Parsed Swagger object / 파싱된 Swagger 객체
 */
export async function parseSwaggerFromText(text: string): Promise<any> {
  try {
    let content: any;

    // Try JSON first, then YAML
    try {
      content = JSON.parse(text);
    } catch {
      content = yaml.load(text);
    }

    // Validate the parsed content
    const api = await SwaggerParser.validate(content);
    return api;
  } catch (error: any) {
    throw {
      message: 'Failed to parse Swagger from text',
      details: error.message,
      source: 'text input',
    } as SwaggerError;
  }
}

/**
 * Parse Swagger source based on input method
 * 입력 방식에 따라 Swagger 소스 파싱
 * 
 * @param input - Swagger source input data / Swagger 소스 입력 데이터
 * @returns {Promise<SwaggerSource>} Parsed Swagger source / 파싱된 Swagger 소스
 */
export async function parseSwaggerSource(
  input: SwaggerSourceInput
): Promise<SwaggerSource> {
  let swaggerContent: any;

  try {
    switch (input.inputMethod) {
      case 'url':
        if (!input.url) {
          throw new Error('URL is required for URL input method');
        }
        swaggerContent = await parseSwaggerFromUrl(input.url);
        break;

      case 'file':
        if (!input.file) {
          throw new Error('File is required for file input method');
        }
        swaggerContent = await parseSwaggerFromFile(input.file);
        break;

      case 'text':
        if (!input.content) {
          throw new Error('Content is required for text input method');
        }
        swaggerContent = await parseSwaggerFromText(input.content);
        break;

      default:
        throw new Error(`Unknown input method: ${input.inputMethod}`);
    }

    // Generate unique ID if not provided
    const id = input.id || `${input.frameworkName}-${Date.now()}`;

    return {
      id,
      frameworkName: input.frameworkName,
      version: input.version,
      baseUrl: input.baseUrl,
      auth: input.auth,
      swaggerContent,
      originalInput: {
        method: input.inputMethod,
        url: input.inputMethod === 'url' ? input.url : undefined,
        fileName: input.inputMethod === 'file' && input.file ? input.file.name : undefined,
      },
    };
  } catch (error: any) {
    if (error.message && error.details) {
      throw error as SwaggerError;
    }
    throw {
      message: 'Failed to parse Swagger source',
      details: error.message || 'Unknown error',
      source: input.frameworkName,
    } as SwaggerError;
  }
}

/**
 * Validate Swagger source input
 * Swagger 소스 입력 유효성 검증
 * 
 * @param input - Swagger source input data / Swagger 소스 입력 데이터
 * @returns {string | null} Error message or null if valid / 에러 메시지 또는 유효한 경우 null
 */
export function validateSwaggerInput(input: SwaggerSourceInput): string | null {
  if (!input.frameworkName || input.frameworkName.trim() === '') {
    return 'Framework name is required';
  }

  if (!input.version || input.version.trim() === '') {
    return 'Version is required';
  }

  if (!input.baseUrl || input.baseUrl.trim() === '') {
    return 'Base URL is required';
  }

  // Validate URL format
  if (input.baseUrl) {
    try {
      new URL(input.baseUrl);
    } catch {
      return 'Invalid base URL format';
    }
  }

  switch (input.inputMethod) {
    case 'url':
      if (!input.url || input.url.trim() === '') {
        return 'URL is required for URL input method';
      }
      try {
        new URL(input.url);
      } catch {
        return 'Invalid Swagger URL format';
      }
      break;

    case 'file':
      if (!input.file) {
        return 'File is required for file input method';
      }
      break;

    case 'text':
      if (!input.content || input.content.trim() === '') {
        return 'Content is required for text input method';
      }
      break;

    default:
      return 'Invalid input method';
  }

  return null;
}

/**
 * Determine input method from swagger path
 * Swagger 경로에서 입력 방식 결정
 * 
 * @param path - Swagger path string / Swagger 경로 문자열
 * @returns {InputMethod} Input method / 입력 방식
 */
function determineInputMethod(path: string): InputMethod {
  if (path === 'manual input') return 'text';
  if (path.startsWith('http://') || path.startsWith('https://')) return 'url';
  return 'file';
}

/**
 * Parse api.yaml file and extract sources
 * api.yaml 파일을 파싱하여 소스 추출
 * 
 * @param yamlContent - api.yaml content string / api.yaml 내용 문자열
 * @returns {Promise<ParsedApiYaml>} Parsed sources and merged data / 파싱된 소스와 병합 데이터
 */
export async function parseApiYaml(yamlContent: string): Promise<ParsedApiYaml> {
  try {
    // Parse YAML content
    const parsed = yaml.load(yamlContent) as MergedYaml;

    if (!parsed.services || !parsed.swaggerPath) {
      throw new Error('Invalid api.yaml format: missing services or swaggerPath section');
    }

    const sources: SwaggerSourceInput[] = [];

    // Extract sources from swaggerPath
    for (const [frameworkName, path] of Object.entries(parsed.swaggerPath)) {
      const service = parsed.services[frameworkName];

      if (!service) {
        console.warn(`Service info not found for framework: ${frameworkName}`);
        continue;
      }

      const inputMethod = determineInputMethod(path);

      sources.push({
        frameworkName,
        version: service.version,
        baseUrl: service.baseurl,
        auth: {
          type: service.auth.type as any,
          username: service.auth.username,
          password: service.auth.password,
        },
        inputMethod,
        url: inputMethod === 'url' ? path : undefined,
        content: inputMethod === 'text' ? undefined : undefined,
      });
    }

    return { sources, mergedData: parsed };
  } catch (error: any) {
    throw {
      message: 'Failed to parse api.yaml',
      details: error.message,
      source: 'api.yaml',
    } as SwaggerError;
  }
}

