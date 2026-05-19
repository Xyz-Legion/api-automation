
import { HTTPUtils } from '@helpers/http-utils';
import { Endpoint } from '@helpers/endpoint';
import {configJson} from '@config'
export function makeApiCall(endpoint: Endpoint) {

  const { method, path, request } = endpoint;
  let url = HTTPUtils.resolvePathParams(path, request.path || {});
  if (request.query) {
    url += HTTPUtils.buildQueryString(request.query);
  }

  const headers = {
    'Content-Type': 'application/json',
    ...request.headers,
  };
  let requestConfig = {
    method: method,
    url: new URL(url, configJson.baseurl).toString(),
    failOnStatusCode: false,
    headers: headers,
    body: request.body
  }

  return cy.request(requestConfig);

}
