import { describe, expect, it } from 'vitest';
import { customerMail, isCustomerMail } from './customer-mail.js';

const input = {
  vertical: 'Okapi Test',
  reference: 'APP-1',
  link: 'https://site.test/fr/request/abc',
  message: 'Votre <b>numéro</b> ?',
};

describe('customerMail', () => {
  it('carries the tracking link and escapes what people wrote', () => {
    const received = customerMail('RECEIVED', 'fr', input);
    expect(received.text).toContain(input.link);
    expect(received.text).not.toContain('numéro');
    const asked = customerMail('INFORMATION_REQUIRED', 'fr', input);
    expect(asked.html).toContain('&lt;b&gt;numéro');
    expect(asked.html).not.toContain('<b>');
  });

  it('never sends the internal reason of a refusal', () => {
    const { text, html } = customerMail('REJECTED', 'en', input);
    expect(text + html).not.toContain('numéro');
  });

  it('keeps a vertical name on one subject line', () => {
    const { subject } = customerMail('APPROVED', 'sw', {
      ...input,
      vertical: 'A\r\nBcc: x',
    });
    expect(subject).not.toMatch(/[\r\n]/);
  });

  it('writes only for the steps the customer must know', () => {
    expect(isCustomerMail('IN_REVIEW')).toBe(false);
    expect(isCustomerMail('APPROVED')).toBe(true);
  });
});
