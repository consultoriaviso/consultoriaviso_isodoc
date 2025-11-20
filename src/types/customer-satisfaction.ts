
export type ClientStatus = 'Active' | 'Inactive';
export type SurveyStatus = 'Draft' | 'Sent' | 'Completed';
export type Rating = 'Excellent' | 'Good' | 'Fair' | 'Poor';
export type ResponseStatus = 'Pending' | 'Responded' | 'Poor';

export interface Client {
  id: string;
  name: string;
  responsibleName: string;
  email: string;
  status: ClientStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface SurveyItem {
  id: string;
  question: string;
  weight: number; // 1-10
}

export interface Survey {
  id: string;
  title: string;
  items: SurveyItem[];
  recipients: string[]; // Client IDs
  sender: {
    id: string;
    name: string;
    email: string;
  };
  smtpConfig: {
    host: string;
    port: number;
    user: string;
    password: string;
  };
  sentDate: Date;
  status: SurveyStatus;
}

export interface SurveyAnswer {
  itemId: string;
  rating: Rating;
  comment?: string;
}

export interface SurveyResponse {
  id: string;
  surveyId: string;
  clientId: string;
  answers: SurveyAnswer[];
  suggestion?: string;
  aiAnalysis?: string;
  respondedDate: Date;
}
