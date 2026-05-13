export interface UserCategory {
  id: string;
  name: string;
  keywords: string[];
}

export interface ClassificationResult {
  requirement: string;
  primaryCategory: string;
  secondaryCategory?: string;
  confidence: number;
  isUnclear?: boolean;
  clarityIssue?: string;
  suggestion?: string;
}

export interface ClassificationResponse {
  results: ClassificationResult[];
}
