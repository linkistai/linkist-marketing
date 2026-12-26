/** Words as part of a web address: lower case, joined by hyphens, 60 characters at most. */
const address = (text: string, left: RegExp) => text.toLowerCase().replace(left, '').split(/\s+/).filter(Boolean).join('-').slice(0, 60);

/** The id of a help question. Only letters and figures stay, so "one-time" becomes "onetime". Links on and off the site use these. */
export const questionId = (question: string): string => address(question, /[^a-z0-9\s]/g);

/** The id of a heading in an article or a legal document: "one-time" stays as it is, and "&" is spelled out. */
export const headingId = (heading: string): string => address(heading.replaceAll('&', ' and '), /[^a-z0-9\s-]/g);
