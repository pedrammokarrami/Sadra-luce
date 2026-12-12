export interface ReservationFormInput {
  checkIn: string;
  checkOut: string;
  guests: number;
  guestName: string;
  phoneNumber: string;
  preferredExperiences: string[];
  additionalMessage: string;
}

export interface ValidationErrors {
  checkIn?: string;
  checkOut?: string;
  guests?: string;
  guestName?: string;
  phoneNumber?: string;
}

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(`${checkIn}T00:00:00Z`);
  const end = new Date(`${checkOut}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

export function validateReservationInput(input: ReservationFormInput): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!input.checkIn.trim()) {
    errors.checkIn = 'checkInRequired';
  }
  if (!input.checkOut.trim()) {
    errors.checkOut = 'checkOutRequired';
  } else if (input.checkIn && calculateNights(input.checkIn, input.checkOut) <= 0) {
    errors.checkOut = 'checkOutAfterCheckIn';
  }

  if (!Number.isFinite(input.guests) || input.guests < 1 || input.guests > 6) {
    errors.guests = 'guestsRange';
  }

  if (!input.guestName.trim() || input.guestName.trim().length < 2) {
    errors.guestName = 'guestNameRequired';
  }

  const digitsOnly = input.phoneNumber.replace(/[^\d+]/g, '');
  if (!digitsOnly || digitsOnly.length < 7) {
    errors.phoneNumber = 'phoneRequired';
  }

  return errors;
}

export function formatConciergeMessage(input: ReservationFormInput): string {
  const experiencesText =
    input.preferredExperiences.length > 0 ? input.preferredExperiences.join(', ') : 'None selected yet';
  const notesParts: string[] = [];
  if (input.guestName.trim()) notesParts.push(`Name: ${input.guestName.trim()}`);
  if (input.phoneNumber.trim()) notesParts.push(`Phone: ${input.phoneNumber.trim()}`);
  if (input.additionalMessage.trim()) notesParts.push(input.additionalMessage.trim());

  const notesText = notesParts.length > 0 ? notesParts.join(' | ') : 'No additional notes';

  return [
    'Hello LUC Concierge,',
    'I am interested in staying at LUC Villa in Qeshm.',
    '',
    `Check-in: ${input.checkIn || 'TBD'}`,
    `Check-out: ${input.checkOut || 'TBD'}`,
    `Guests: ${input.guests}`,
    `Preferred Experiences: ${experiencesText}`,
    `Additional Notes: ${notesText}`,
    '',
    'Please share availability and reservation details.',
  ].join('\n');
}

export function buildWhatsAppUrl(configuredNumber: string, message: string): {
  url: string;
  hasConfiguredRecipient: boolean;
} {
  const cleanDigits = configuredNumber.replace(/\D/g, '');
  const encoded = encodeURIComponent(message);
  if (cleanDigits.length >= 7) {
    return {
      url: `https://wa.me/${cleanDigits}?text=${encoded}`,
      hasConfiguredRecipient: true,
    };
  }
  return {
    url: `https://wa.me/?text=${encoded}`,
    hasConfiguredRecipient: false,
  };
}
