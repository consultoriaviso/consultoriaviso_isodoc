
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function calculateRatingScore(rating: string): number {
  switch (rating) {
    case 'Excellent': return 4;
    case 'Good': return 3;
    case 'Fair': return 2;
    case 'Poor': return 1;
    default: return 0;
  }
}

export function getRatingColor(rating: string): string {
  switch (rating) {
    case 'Excellent': return 'bg-green-100 text-green-800';
    case 'Good': return 'bg-blue-100 text-blue-800';
    case 'Fair': return 'bg-yellow-100 text-yellow-800';
    case 'Poor': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'Active':
    case 'Completed':
    case 'Responded': return 'bg-green-100 text-green-800';
    case 'Draft': 
    case 'Pending': return 'bg-blue-100 text-blue-800';
    case 'Inactive':
    case 'Poor': return 'bg-red-100 text-red-800';
    case 'Sent': return 'bg-yellow-100 text-yellow-800';
    default: return 'bg-gray-100 text-gray-800';
  }
}

export function getResultColor(result: string): string {
  switch (result) {
    case 'Positive': return 'bg-green-100 text-green-800';
    case 'Neutral': return 'bg-blue-100 text-blue-800';
    case 'Negative': return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
}

export function calculateSurveyResult(answers: any[]): string {
  if (!answers || answers.length === 0) return 'Pending';
  
  const totalWeight = answers.reduce((sum, a) => sum + (a.weight || 1), 0);
  const score = answers.reduce((sum, a) => sum + (calculateRatingScore(a.rating) * (a.weight || 1)), 0) / totalWeight;
  
  if (score > 3) return 'Positive';
  if (score > 2) return 'Neutral';
  return 'Negative';
}
