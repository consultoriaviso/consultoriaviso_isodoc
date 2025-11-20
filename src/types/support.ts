
export interface Ticket {
  id: string;
  user_id: string;
  subject: string;
  description: string;
  priority: string;
  status: string;
  created_at: string;
  updated_at: string;
  last_response_at?: string;
  email: string;
  user_name: string;
}

export interface TicketResponse {
  id: string;
  ticket_id: string;
  user_id: string;
  message: string;
  created_at: string;
  user_name: string;
  is_staff: boolean;
}
