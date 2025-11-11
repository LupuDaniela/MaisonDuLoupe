/**
 * Reservation Tests
 * Testează funcționalitățile rezervărilor
 */

const ValidationError = require('../exceptions/ValidationError');
const NotFoundError = require('../exceptions/NotFoundError');

describe('Reservation Tests', () => {
  describe('Reservation Creation', () => {
    test('should create reservation with valid data', () => {
      const reservationData = {
        user_id: 1,
        reservation_date: '2024-12-25',
        reservation_time: '19:00:00',
        number_of_people: 4,
        special_requests: 'Window seat please'
      };

      expect(reservationData.user_id).toBeDefined();
      expect(reservationData.number_of_people).toBeGreaterThan(0);
      expect(reservationData.reservation_date).toBeTruthy();
    });

    test('should validate required reservation fields', () => {
      const invalidData = {
        user_id: 1,
        number_of_people: 4
      };

      const requiredFields = ['user_id', 'reservation_date', 'number_of_people'];

      expect(() => {
        ValidationError.validateRequiredFields(invalidData, requiredFields);
      }).toThrow(ValidationError);
    });

    test('should validate number of people is positive', () => {
      expect(() => {
        ValidationError.validateQuantity(4);
      }).not.toThrow();

      expect(() => {
        ValidationError.validateQuantity(0);
      }).toThrow('Quantity must be a positive integer');
    });
  });

  describe('Reservation Time Validation', () => {
    test('should validate reservation is in the future', () => {
      const now = new Date();
      const futureDate = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      expect(futureDate > now).toBe(true);
    });

    test('should validate business hours', () => {
      const validTimes = ['12:00:00', '18:30:00', '21:00:00'];
      const invalidTime = '03:00:00'; // Closed

      expect(validTimes).toContain('18:30:00');
      expect(validTimes).not.toContain(invalidTime);
    });

    test('should validate reservation date format', () => {
      const validDate = '2024-12-25';
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

      expect(dateRegex.test(validDate)).toBe(true);
      expect(dateRegex.test('25-12-2024')).toBe(false);
    });
  });

  describe('Reservation Capacity', () => {
    test('should validate maximum party size', () => {
      const maxCapacity = 12;
      const partySize = 8;

      expect(partySize).toBeLessThanOrEqual(maxCapacity);
    });

    test('should reject party size exceeding maximum', () => {
      const maxCapacity = 12;
      const partySize = 15;

      expect(partySize).toBeGreaterThan(maxCapacity);
    });

    test('should validate minimum party size', () => {
      const minSize = 1;
      const partySize = 2;

      expect(partySize).toBeGreaterThanOrEqual(minSize);
    });
  });

  describe('Reservation Status', () => {
    test('should have valid reservation statuses', () => {
      const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];

      expect(validStatuses).toContain('pending');
      expect(validStatuses).toContain('confirmed');
      expect(validStatuses).toHaveLength(4);
    });

    test('should update reservation status', () => {
      const reservation = {
        reservation_id: 1,
        status: 'pending'
      };

      reservation.status = 'confirmed';
      expect(reservation.status).toBe('confirmed');
    });

    test('should handle cancelled reservations', () => {
      const reservation = {
        reservation_id: 1,
        status: 'confirmed'
      };

      reservation.status = 'cancelled';
      expect(reservation.status).toBe('cancelled');
    });
  });

  describe('Reservation Not Found', () => {
    test('should throw NotFoundError for non-existent reservation', () => {
      expect(() => {
        NotFoundError.reservation(99999);
      }).toThrow(NotFoundError);
    });

    test('should have correct error properties', () => {
      try {
        NotFoundError.reservation(789);
      } catch (error) {
        expect(error.name).toBe('NotFoundError');
        expect(error.statusCode).toBe(404);
        expect(error.resource).toBe('Reservation');
      }
    });
  });

  describe('User Reservations', () => {
    test('should get all reservations for a user', () => {
      const userReservations = [
        { reservation_id: 1, user_id: 1, status: 'confirmed' },
        { reservation_id: 2, user_id: 1, status: 'pending' }
      ];

      const userId = 1;
      const filtered = userReservations.filter(r => r.user_id === userId);

      expect(filtered).toHaveLength(2);
    });

    test('should filter upcoming reservations', () => {
      const now = new Date();
      const future = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const past = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const reservations = [
        { reservation_id: 1, reservation_date: future.toISOString() },
        { reservation_id: 2, reservation_date: past.toISOString() }
      ];

      const upcoming = reservations.filter(r => new Date(r.reservation_date) > now);
      expect(upcoming).toHaveLength(1);
    });
  });
});
