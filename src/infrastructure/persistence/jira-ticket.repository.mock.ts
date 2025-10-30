import { Injectable } from '@nestjs/common';
import { IJiraTicketRepository } from '../../domain/repositories/ijira-ticket.repository';
import { JiraTicket, EstadoTicket } from '../../domain/entities/jira-ticket.entity';

@Injectable()
export class JiraTicketRepositoryMock implements IJiraTicketRepository {
  private tickets: Map<string, JiraTicket> = new Map();

  async save(ticket: JiraTicket): Promise<JiraTicket> {
    this.tickets.set(ticket.id, ticket);
    return ticket;
  }

  async findById(id: string): Promise<JiraTicket | null> {
    return this.tickets.get(id) || null;
  }

  async findByTicketKey(ticketKey: string): Promise<JiraTicket | null> {
    for (const ticket of this.tickets.values()) {
      if (ticket.ticketKey === ticketKey) {
        return ticket;
      }
    }
    return null;
  }

  async findByOrdenId(ordenId: string): Promise<JiraTicket | null> {
    for (const ticket of this.tickets.values()) {
      if (ticket.ordenId === ordenId) {
        return ticket;
      }
    }
    return null;
  }

  async findByEstado(estado: EstadoTicket): Promise<JiraTicket[]> {
    return Array.from(this.tickets.values()).filter((t) => t.estado === estado);
  }

  async findByAsignadoA(usuario: string): Promise<JiraTicket[]> {
    return Array.from(this.tickets.values()).filter((t) => t.asignadoA === usuario);
  }

  async update(ticket: JiraTicket): Promise<JiraTicket> {
    this.tickets.set(ticket.id, ticket);
    return ticket;
  }

  async delete(id: string): Promise<void> {
    this.tickets.delete(id);
  }
}
