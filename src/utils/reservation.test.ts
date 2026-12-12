import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateNights,
  validateReservationInput,
  formatConciergeMessage,
  buildWhatsAppUrl,
} from './reservation';

test('calculateNights computes positive night difference and rejects invalid order', () => {
  assert.equal(calculateNights('2026-12-20', '2026-12-23'), 3);
  assert.equal(calculateNights('2026-12-23', '2026-12-20'), 0);
  assert.equal(calculateNights('', '2026-12-20'), 0);
});

test('validateReservationInput catches missing required fields and guest limits (>6)', () => {
  const errors = validateReservationInput({
    checkIn: '2026-12-20',
    checkOut: '2026-12-19',
    guests: 8,
    guestName: ' ',
    phoneNumber: '123',
    preferredExperiences: [],
    additionalMessage: '',
  });

  assert.equal(errors.checkOut, 'checkOutAfterCheckIn');
  assert.equal(errors.guests, 'guestsRange');
  assert.equal(errors.guestName, 'guestNameRequired');
  assert.equal(errors.phoneNumber, 'phoneRequired');
});

test('validateReservationInput passes valid reservation data up to 6 guests', () => {
  const errors = validateReservationInput({
    checkIn: '2026-12-20',
    checkOut: '2026-12-24',
    guests: 4,
    guestName: 'Sara Ahmadi',
    phoneNumber: '+989121234567',
    preferredExperiences: ['Lenj Boat Tour', 'Yoga Sessions'],
    additionalMessage: 'Late afternoon arrival',
  });

  assert.deepEqual(errors, {});
});

test('formatConciergeMessage follows exact required WhatsApp Concierge template', () => {
  const message = formatConciergeMessage({
    checkIn: '2026-12-20',
    checkOut: '2026-12-24',
    guests: 2,
    guestName: 'Dara',
    phoneNumber: '+989120001122',
    preferredExperiences: ['Mangrove Safari'],
    additionalMessage: 'Quiet ocean suite preference',
  });

  assert.ok(message.startsWith('Hello LUC Concierge,\nI am interested in staying at LUC Villa in Qeshm.'));
  assert.ok(message.includes('Check-in: 2026-12-20'));
  assert.ok(message.includes('Check-out: 2026-12-24'));
  assert.ok(message.includes('Guests: 2'));
  assert.ok(message.includes('Preferred Experiences: Mangrove Safari'));
  assert.ok(message.includes('Please share availability and reservation details.'));
});

test('buildWhatsAppUrl never invents fake recipient number when unconfigured', () => {
  const unconfigured = buildWhatsAppUrl('', 'Hello LUC Concierge');
  assert.equal(unconfigured.hasConfiguredRecipient, false);
  assert.equal(unconfigured.url, 'https://wa.me/?text=Hello%20LUC%20Concierge');

  const configured = buildWhatsAppUrl('+98 912 345 6789', 'Hello');
  assert.equal(configured.hasConfiguredRecipient, true);
  assert.equal(configured.url, 'https://wa.me/989123456789?text=Hello');
});
