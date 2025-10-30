import { JiraTicket, EstadoTicket } from '../entities/jira-ticket.entity';

export interface IJiraTicketRepository {
  save(ticket: JiraTicket): Promise<JiraTicket>;
  findById(id: string): Promise<JiraTicket | null>;
  findByTicketKey(ticketKey: string): Promise<JiraTicket | null>;
  findByOrdenId(ordenId: string): Promise<JiraTicket | null>;
  findByEstado(estado: EstadoTicket): Promise<JiraTicket[]>;
  findByAsignadoA(usuario: string): Promise<JiraTicket[]>;
  update(ticket: JiraTicket): Promise<JiraTicket>;
  delete(id: string): Promise<void>;
}
