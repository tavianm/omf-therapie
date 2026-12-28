import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { render, toPlainText } from '@react-email/render';
import { createTransport } from 'nodemailer';
import { parse as parseToml } from 'toml';
import { describe, expect, it } from 'vitest';
import { PriceCard } from '../../src/components/pricing/PriceCard';
import AppointmentConfirmed from '../../src/emails/AppointmentConfirmed';

describe('dependency upgrade compatibility', () => {
  it('renders formatted pricing features with the HTML parser', () => {
    const html = renderToStaticMarkup(
      createElement(PriceCard, {
        title: 'Séance',
        priceDetails: [{ price: '60 €', duration: '1 heure' }],
        features: ['Un <strong>suivi personnalisé</strong>'],
        index: 0,
      }),
    );
    expect(html).toContain('<strong>suivi personnalisé</strong>');
  });

  it('renders a confirmation email and its plain-text alternative', async () => {
    const html = await render(
      createElement(AppointmentConfirmed, {
        patientName: 'Camille',
        appointmentType: 'individual',
        appointmentMode: 'video',
        scheduledAt: '2027-01-15T10:00:00Z',
        duration: 60,
        finalPrice: 6000,
        videoLink: 'https://example.com/video',
        googleCalendarLink: 'https://example.com/google',
        appleCalendarLink: 'https://example.com/apple',
        outlookCalendarLink: 'https://example.com/outlook',
      }),
    );
    expect(html).toMatch(/Bonjour\s*(?:<!--\s*-->)?Camille/);
    expect(html).toContain('https://example.com/video');
    const text = toPlainText(html);
    expect(text).toContain('Bonjour Camille');
    expect(text).toContain('https://example.com/video');
  });

  it('constructs an SMTP message with the updated Nodemailer transport', async () => {
    const transport = createTransport({ streamTransport: true, buffer: true });
    const result = await transport.sendMail({
      from: 'cabinet@example.com',
      to: 'patient@example.com',
      subject: 'Confirmation',
      text: 'Votre rendez-vous est confirmé.',
    });
    expect(result.envelope).toEqual({
      from: 'cabinet@example.com',
      to: ['patient@example.com'],
    });
    expect(result.message.toString()).toContain(
      'Votre rendez-vous est confirm',
    );
  });

  it('parses the Netlify deployment configuration with the updated TOML parser', () => {
    const config = parseToml(readFileSync('netlify.toml', 'utf8'));
    expect(config.build.publish).toBe('dist');
    expect(config.functions.directory).toBe('netlify/functions');
  });
});
