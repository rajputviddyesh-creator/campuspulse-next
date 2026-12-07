import type { Institution, Ticket } from '../types';

export function generateTicketId(
  institution: Institution,
  existingTickets: Array<Pick<Ticket, 'id'>>,
): string {
  const instCode = institution === 'NMIET' ? 'NM' : 'NC';
  const year = new Date().getFullYear().toString().slice(-2);
  let id: string;
  do {
    const random = Math.floor(100000 + Math.random() * 900000);
    id = `CP-${instCode}-${year}-${random}`;
  } while (existingTickets.some((t) => t.id === id));
  return id;
}
