export interface Prompt {
  id: string;
  user_id?: string;
  text_input: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
  updated_at: string;
}

export interface PromptAsset {
  id: string;
  prompt_id: string;
  asset_type: 'image' | 'pdf' | 'document' | 'other';
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type?: string;
  created_at: string;
}

export interface FunctionalRequirement {
  id: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
}

export interface TechnicalConstraints {
  platform?: string[];
  performance?: string[];
  security?: string[];
  integrations?: string[];
}

export interface PromptRefinement {
  id: string;
  prompt_id: string;
  version: number;
  core_intent: string;
  functional_requirements: FunctionalRequirement[];
  technical_constraints: TechnicalConstraints;
  expected_deliverables: string[];
  assumptions: string[];
  ambiguities: string[];
  validation_status: 'complete' | 'partial' | 'rejected';
  rejection_reason?: string;
  full_output: RefinedPrompt;
  created_at: string;
}

export interface RefinedPrompt {
  version: number;
  coreIntent: string;
  functionalRequirements: FunctionalRequirement[];
  technicalConstraints: TechnicalConstraints;
  expectedDeliverables: string[];
  assumptions: string[];
  ambiguities: string[];
  inputAssets: Array<{
    type: string;
    fileName: string;
  }>;
  validationStatus: 'complete' | 'partial' | 'rejected';
  rejectionReason?: string;
}
