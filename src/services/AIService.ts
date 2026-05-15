import axios from 'axios';
import { AICommandResponse } from '../types';

export const AIService = {
  async processCommand(command: string, context: any): Promise<AICommandResponse> {
    const response = await axios.post('/api/ai/command', { command, context });
    return response.data;
  },

  async predictRisk(loanData: any, customerHistory: any) {
    const response = await axios.post('/api/ai/risk-prediction', { loanData, customerHistory });
    return response.data;
  }
};
