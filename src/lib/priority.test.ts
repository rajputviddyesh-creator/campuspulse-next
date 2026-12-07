import { describe, expect, it } from 'vitest';
import { calculatePriority, priorityLevelFor } from './priority';
import { validateIssueReport } from './validation';

describe('Priority Engine (0-100 rule-based)', () => {
  it('computes expected score for critical electrical hazard', () => {
    const res = calculatePriority({
      institution: 'NMIET',
      category: 'Electrical',
      severity: 'Critical',
      urgency: 'Immediate',
      safetyRisk: true,
      affectedPeople: 40,
      building: 'NMIET Labs',
      roomNumber: 'Lab 202',
    });
    // 32 (Critical) + 25 (Safety) + 15 (31+ people) + 8 (Electrical) + 12 (Immediate) = 92
    expect(res.score).toBe(92);
    expect(res.level).toBe('Critical');
    expect(res.department).toBe('Electrical & Power Engineering Cell');
  });

  it('adds recurrence bonus when same institution, building, room and category match', () => {
    const res = calculatePriority(
      {
        institution: 'NCER',
        category: 'Wi-Fi',
        severity: 'Moderate',
        urgency: 'Normal',
        safetyRisk: false,
        affectedPeople: 5,
        building: 'NCER Academic Block',
        roomNumber: 'Room 101',
      },
      [
        {
          id: 'CP-NC-26-100001',
          institution: 'NCER',
          category: 'Wi-Fi',
          building: 'ncer academic block',
          roomNumber: 'room 101',
        },
      ],
    );
    expect(res.isRecurring).toBe(true);
    expect(res.factors.some((f) => f.category === 'recurrence' && f.points === 8)).toBe(true);
  });

  it('maps score thresholds to priority levels', () => {
    expect(priorityLevelFor(80)).toBe('Critical');
    expect(priorityLevelFor(60)).toBe('High');
    expect(priorityLevelFor(40)).toBe('Medium');
    expect(priorityLevelFor(20)).toBe('Low');
  });
});

describe('Validation', () => {
  it('validates complete NMIET/NCER report and rejects decimals in affectedPeople', () => {
    const valid = {
      institution: 'NCER',
      category: 'Laboratory',
      building: 'NCER Innovation Labs',
      roomNumber: 'Lab 1',
      description: 'Oscilloscope power supply tripped during practical exam.',
      severity: 'Major',
      urgency: 'High',
      affectedPeople: 20,
      safetyRisk: false,
      reporterName: 'Omkar Shinde',
    };
    expect(validateIssueReport(valid).valid).toBe(true);
    expect(validateIssueReport({ ...valid, affectedPeople: 2.5 }).valid).toBe(false);
  });
});
