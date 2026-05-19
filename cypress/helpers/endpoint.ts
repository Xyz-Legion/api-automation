import { Core } from '@helpers/common';

export interface ResponseHeaders {
  location?: RegExp; // regex
  'content-range'?: string;}

export interface EndpointRequest {
  body?: Record<string, any>;
  path?: Record<string, any>;
  query?: Record<string, any>;
  headers?: Record<string, any>;
  cookie?: Record<string, any>;
  maxRedirects?: number;
}

export interface EndpointResponse {
  statuscode: Core.HttpStatusCodeType;
  headers?: any;
  comparisonStrategy? :Core.ComparisonStrategy;
  body?: any;
}

export interface TestCase {
  tags?: Core.TagType[];
  description?: string;
  request: EndpointRequest;
  response: EndpointResponse;
}

export interface Endpoint {
  method: Core.HttpMethod;
  path: string;
  accepts?: Core.TypeDTO;
  request?: EndpointRequest;
  returns?: Core.TypeDTO;
  response?: EndpointResponse;
}

export interface EndpointFeature {
  description: string | null;
  summary: string | null;
  operationId: string;
  method: Core.HttpMethod;
  path: string;
  query?: any[] | null;
  accepts?: Core.TypeDTO;
  returns?: Core.TypeDTO;
  tests: TestCase[];
}