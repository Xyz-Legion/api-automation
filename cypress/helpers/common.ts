
export namespace Core {
  export type CustomTestContext = Record<string, unknown>;

  export type TagType = "sunny" | "cloudy" | "smoke" | "regression" | "e2e";

  export type TypeDTO = string;

  export type HttpMethod = 'get' | 'post' | 'put' | 'pull' | 'patch' | 'delete' | 'head';

  export type HttpStatusCodeType =
    | 200 | 201 | 202 | 204 | 206
    | 301
    | 400 | 401 | 403 | 404 | 409
    | 500 | 503;

  export async function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  // compare response data mode
  export enum ComparisonStrategy {
    ORDERED = 'ordered',
    UNORDERED = 'unordered',// any order
    MATCHES = 'matches',// default value
    INCLUDES = 'includes',
    SUBSET = 'subset' // every object in array B must exist in array A,
                      // matching only fields present in B, ignoring order
  };
}
