import { Core } from '@helpers/common';
import _ from 'lodash';
type compareResult = {
  result: boolean;
  error?: string[]
}
const isSubsetMatch = (actual: any, expected: any, comparisonStrategy: Core.ComparisonStrategy = Core.ComparisonStrategy.MATCHES): compareResult => {
  let result: boolean = false
  switch (comparisonStrategy) {
    case Core.ComparisonStrategy.ORDERED:
      result = _.isEqual(actual, expected)
      break;
    case Core.ComparisonStrategy.UNORDERED:
      result = (
        _.size(actual) === _.size(expected) &&
        _.isEqual(normalizeForAnyOrder(actual), normalizeForAnyOrder(expected))
      )
      break;
    case Core.ComparisonStrategy.MATCHES:
      // expected is a subset of actual
      result = _.isMatch(actual, expected)
      break;
    case Core.ComparisonStrategy.INCLUDES:
      // every item in expected exists in actual
      result = _.every(expected, subItem => _.some(actual, superItem => _.isEqual(superItem, subItem)))
      break;
    case Core.ComparisonStrategy.SUBSET:
      // // every object in array B must exist in array A, matching only fields present in B, ignoring order
      result = _.every(expected, subItem => _.some(actual, superItem => _.isMatch(superItem, subItem)))
      break;
    default:
      throw new Error('Unknown compare mode')
  }

  if (result) return { result: true };
  return {
    result: false,
    error: getObjectsDiff(actual, expected)
  };
}

const getObjectsDiff = (actual: any, expected: any, path = ''): string[] => {
  const mismatches: string[] = [];

  if (_.isEqual(expected, actual)) {
    return mismatches;
  }

  if (_.isPlainObject(expected) && _.isPlainObject(actual)) {
    for (const key of Object.keys(expected)) {
      if (!(key in actual)) {
        mismatches.push(`${path}${key} ❌ missing in actual`);
      } else {
        mismatches.push(
          ...getObjectsDiff(expected[key], actual[key], `${path}${key}.`)
        );
      }
    }
  } else {
    mismatches.push(
      `${path}❌ expected: ${JSON.stringify(expected)}, got: ${JSON.stringify(actual)}`
    );
  }

  return mismatches;
}
function normalizeForAnyOrder(collection: any[]): any[] {
  if (!Array.isArray(collection)) return collection

  // primitives (string / number / boolean)
  if (!_.isObject(collection[0])) {
    return _.sortBy(collection)
  }

  // objects → create stable string keys
  return _.sortBy(collection, item =>
    JSON.stringify(
      _.toPairs(item).sort() // sort object keys to make it stable
    )
  )
}

export const DataCompareUtils = {
  isSubsetMatch: isSubsetMatch,
  getObjectsDiff: getObjectsDiff
};
