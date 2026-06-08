
export interface QuestionOption {
    letter: string;
    text: string;
    score: number;
}

export interface Question {
    id: string;
    section: string;
    text: string;
    type: string;
    options: QuestionOption[];
    domain: string[];
    weight: number;
    indicator: string;
    mandatory: boolean;
    followUp: string | null;
}

export interface UserResponse {
    questionId: string;
    answer: string; // 'A', 'B', 'C', 'D'
    timestamp: string;
}

export interface Session {
    id: string;
    startTime: string;
    responses: UserResponse[];
    status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
    riskScore?: any;
}
