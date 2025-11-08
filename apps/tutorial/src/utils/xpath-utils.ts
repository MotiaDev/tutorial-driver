/**
 * A utility class for building XPath queries in a fluent style.
 * Supports tag, attribute equals, contains, starts-with, ends-with, and index filtering.
 *
 * Example usage:
 *   xpath('div').attr('data-testid', 'test-id').index(0).toString()
 */
const quote = (str: string): string => {
  // Handles both single and double quotes in the string for XPath
  if (!str.includes("'")) {
    return `'${str}'`
  }
  if (!str.includes('"')) {
    return `"${str}"`
  }
  // If it contains both single and double quotes, use concat(...)
  return (
    'concat(' +
    str
      .split("'")
      .map((s, i, arr) => (i < arr.length - 1 ? `'${s}', "'", ` : `'${s}'`))
      .join('') +
    ')'
  )
}

export class XPath {
  private tag: string
  private predicates: string[] = []

  constructor(tag: string) {
    this.tag = tag
  }

  /**
   * Filter by attribute equals to value
   */
  attr(attrName: string, value: string): this {
    this.predicates.push(`@${attrName} = ${quote(value)}`)
    return this
  }

  /**
   * Filter by attribute contains value
   */
  attrContains(attrName: string, value: string): this {
    this.predicates.push(`contains(@${attrName}, ${quote(value)})`)
    return this
  }

  /**
   * Filter by text contains value
   */
  textContains(value: string): this {
    this.predicates.push(`contains(text(), ${quote(value)})`)
    return this
  }

  /**
   * Filter by attribute starts with value
   */
  attrStartsWith(attrName: string, value: string): this {
    this.predicates.push(`starts-with(@${attrName}, ${quote(value)})`)
    return this
  }

  /**
   * Filter by attribute ends with value
   */
  attrEndsWith(attrName: string, value: string): this {
    // XPath 1.0 workaround for "ends-with":
    // ends-with(@attr, 'val') ≈ substring(@attr, string-length(@attr) - string-length('val') + 1) = 'val'
    this.predicates.push(
      `substring(@${attrName}, string-length(@${attrName}) - string-length(${quote(value)}) + 1) = ${quote(value)}`,
    )
    return this
  }

  /**
   * Index filtering (0-based; will produce XPath with [N+1])
   */
  index(idx: number): this {
    // XPath indices are 1-based, so +1
    this.predicates.push(`position() = ${idx + 1}`)
    return this
  }

  /**
   * Returns the XPath string representation.
   */
  toString(): string {
    let base = `//${this.tag}`
    if (this.predicates.length) {
      base += `[${this.predicates.join(' and ')}]`
    }
    return base
  }
}

/**
 * Factory function for XPath.
 * Usage: xpath('div').attr('id', 'main').toString()
 */
export const xpath = (tag: string) => new XPath(tag)
