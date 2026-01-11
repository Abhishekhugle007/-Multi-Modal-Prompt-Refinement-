import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface PromptInput {
  promptId: string;
  textInput: string;
  assets: Array<{
    type: string;
    fileName: string;
  }>;
}

interface RefinedPrompt {
  version: number;
  coreIntent: string;
  functionalRequirements: Array<{
    id: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
  }>;
  technicalConstraints: {
    platform?: string[];
    performance?: string[];
    security?: string[];
    integrations?: string[];
  };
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

function analyzeTextInput(text: string): {
  intent: string;
  requirements: Array<{ id: string; description: string; priority: 'high' | 'medium' | 'low' }>;
  constraints: { platform?: string[]; performance?: string[]; security?: string[]; integrations?: string[] };
  deliverables: string[];
  assumptions: string[];
  ambiguities: string[];
} {
  const lowerText = text.toLowerCase();
  
  const spamKeywords = ['joke', 'funny', 'lol', 'haha', 'test test', 'asdf', 'qwerty'];
  const isSpam = spamKeywords.some(keyword => lowerText.includes(keyword)) && text.length < 50;
  
  if (isSpam || text.trim().length < 10) {
    throw new Error('Input appears to be irrelevant or spam');
  }

  const intent = extractIntent(text);
  const requirements = extractRequirements(text);
  const constraints = extractConstraints(text);
  const deliverables = extractDeliverables(text);
  const assumptions = generateAssumptions(text, requirements);
  const ambiguities = generateAmbiguities(text, requirements);

  return { intent, requirements, constraints, deliverables, assumptions, ambiguities };
}

function extractIntent(text: string): string {
  const intentPatterns = [
    /(?:build|create|develop|design|implement|make)\s+(?:a|an)?\s*([^.!?]+)/i,
    /(?:need|want|require)\s+(?:a|an)?\s*([^.!?]+)/i,
    /(?:system|app|application|website|platform|tool)\s+(?:that|to|for)\s+([^.!?]+)/i,
  ];

  for (const pattern of intentPatterns) {
    const match = text.match(pattern);
    if (match) {
      return match[0].trim();
    }
  }

  const sentences = text.split(/[.!?]/);
  return sentences[0]?.trim() || 'Process and analyze provided inputs';
}

function extractRequirements(text: string): Array<{ id: string; description: string; priority: 'high' | 'medium' | 'low' }> {
  const requirements: Array<{ id: string; description: string; priority: 'high' | 'medium' | 'low' }> = [];
  const lowerText = text.toLowerCase();

  const requirementPatterns = [
    { pattern: /(?:must|should|need to|required to)\s+([^.!?]+)/gi, priority: 'high' as const },
    { pattern: /(?:could|might|optional)\s+([^.!?]+)/gi, priority: 'low' as const },
    { pattern: /(?:allow|enable|support|provide)\s+([^.!?]+)/gi, priority: 'medium' as const },
  ];

  requirementPatterns.forEach(({ pattern, priority }) => {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const description = match[0].trim();
      if (description.length > 10 && description.length < 200) {
        requirements.push({
          id: `req-${requirements.length + 1}`,
          description,
          priority,
        });
      }
    }
  });

  if (requirements.length === 0) {
    const sentences = text.split(/[.!?]/).filter(s => s.trim().length > 20);
    sentences.slice(0, 3).forEach((sentence, idx) => {
      requirements.push({
        id: `req-${idx + 1}`,
        description: sentence.trim(),
        priority: 'medium',
      });
    });
  }

  return requirements;
}

function extractConstraints(text: string): {
  platform?: string[];
  performance?: string[];
  security?: string[];
  integrations?: string[];
} {
  const constraints: {
    platform?: string[];
    performance?: string[];
    security?: string[];
    integrations?: string[];
  } = {};

  const lowerText = text.toLowerCase();

  const platformKeywords = ['web', 'mobile', 'ios', 'android', 'desktop', 'react', 'vue', 'angular', 'node', 'python', 'javascript'];
  const performanceKeywords = ['fast', 'real-time', 'scalable', 'performance', 'optimize', 'speed', 'responsive'];
  const securityKeywords = ['secure', 'authentication', 'authorization', 'encryption', 'privacy', 'gdpr', 'compliance'];
  const integrationKeywords = ['api', 'integration', 'database', 'supabase', 'firebase', 'aws', 'stripe', 'payment'];

  const platforms = platformKeywords.filter(kw => lowerText.includes(kw));
  if (platforms.length > 0) constraints.platform = platforms;

  const performance = performanceKeywords.filter(kw => lowerText.includes(kw));
  if (performance.length > 0) constraints.performance = performance.map(p => `${p} requirement mentioned`);

  const security = securityKeywords.filter(kw => lowerText.includes(kw));
  if (security.length > 0) constraints.security = security.map(s => `${s} consideration required`);

  const integrations = integrationKeywords.filter(kw => lowerText.includes(kw));
  if (integrations.length > 0) constraints.integrations = integrations;

  return constraints;
}

function extractDeliverables(text: string): string[] {
  const deliverables: string[] = [];
  const lowerText = text.toLowerCase();

  if (lowerText.includes('ui') || lowerText.includes('interface') || lowerText.includes('frontend')) {
    deliverables.push('User Interface / Frontend Application');
  }
  if (lowerText.includes('backend') || lowerText.includes('api') || lowerText.includes('server')) {
    deliverables.push('Backend API / Server Logic');
  }
  if (lowerText.includes('database') || lowerText.includes('data model') || lowerText.includes('schema')) {
    deliverables.push('Database Schema & Data Models');
  }
  if (lowerText.includes('document') || lowerText.includes('documentation')) {
    deliverables.push('Technical Documentation');
  }
  if (lowerText.includes('test') || lowerText.includes('testing')) {
    deliverables.push('Test Suite & Quality Assurance');
  }

  if (deliverables.length === 0) {
    deliverables.push('Working Prototype', 'Source Code', 'Documentation');
  }

  return deliverables;
}

function generateAssumptions(text: string, requirements: Array<{ description: string }>): string[] {
  const assumptions: string[] = [];
  const lowerText = text.toLowerCase();

  if (!lowerText.includes('user') && !lowerText.includes('authentication')) {
    assumptions.push('No user authentication required (single-user or public access)');
  }

  if (!lowerText.includes('mobile') && !lowerText.includes('responsive')) {
    assumptions.push('Desktop-first design (mobile responsiveness as secondary priority)');
  }

  if (!lowerText.includes('scale') && !lowerText.includes('performance')) {
    assumptions.push('Standard performance requirements (no high-scale optimization needed)');
  }

  if (requirements.length < 3) {
    assumptions.push('Additional requirements may be clarified during development');
  }

  if (!lowerText.includes('data') && !lowerText.includes('database')) {
    assumptions.push('Minimal data persistence required');
  }

  return assumptions;
}

function generateAmbiguities(text: string, requirements: Array<{ description: string }>): string[] {
  const ambiguities: string[] = [];
  const lowerText = text.toLowerCase();

  if (requirements.length < 2) {
    ambiguities.push('What are the complete functional requirements?');
  }

  if (!lowerText.includes('user') && requirements.length > 0) {
    ambiguities.push('Who is the target user/audience for this system?');
  }

  if (!lowerText.includes('platform') && !lowerText.includes('web') && !lowerText.includes('mobile')) {
    ambiguities.push('What platform(s) should this be built for?');
  }

  if (lowerText.includes('process') || lowerText.includes('analyze')) {
    ambiguities.push('What specific processing/analysis methods should be used?');
  }

  if (!lowerText.includes('data') && (lowerText.includes('store') || lowerText.includes('save'))) {
    ambiguities.push('What data needs to be stored and for how long?');
  }

  return ambiguities;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { promptId, textInput, assets }: PromptInput = await req.json();

    if (!promptId || !textInput) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: promptId and textInput' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    await supabase
      .from('prompts')
      .update({ status: 'processing' })
      .eq('id', promptId);

    let validationStatus: 'complete' | 'partial' | 'rejected' = 'complete';
    let rejectionReason: string | undefined;

    try {
      const analysis = analyzeTextInput(textInput);

      if (analysis.requirements.length === 0 || analysis.intent.length < 10) {
        validationStatus = 'partial';
      }

      if (analysis.ambiguities.length > 5) {
        validationStatus = 'partial';
      }

      const refinedPrompt: RefinedPrompt = {
        version: 1,
        coreIntent: analysis.intent,
        functionalRequirements: analysis.requirements,
        technicalConstraints: analysis.constraints,
        expectedDeliverables: analysis.deliverables,
        assumptions: analysis.assumptions,
        ambiguities: analysis.ambiguities,
        inputAssets: assets || [],
        validationStatus,
        rejectionReason,
      };

      const { error: insertError } = await supabase.from('prompt_refinements').insert({
        prompt_id: promptId,
        version: refinedPrompt.version,
        core_intent: refinedPrompt.coreIntent,
        functional_requirements: refinedPrompt.functionalRequirements,
        technical_constraints: refinedPrompt.technicalConstraints,
        expected_deliverables: refinedPrompt.expectedDeliverables,
        assumptions: refinedPrompt.assumptions,
        ambiguities: refinedPrompt.ambiguities,
        validation_status: refinedPrompt.validationStatus,
        rejection_reason: refinedPrompt.rejectionReason,
        full_output: refinedPrompt,
      });

      if (insertError) throw insertError;

      await supabase
        .from('prompts')
        .update({ status: 'completed' })
        .eq('id', promptId);

      return new Response(
        JSON.stringify({ success: true, refinement: refinedPrompt }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    } catch (analysisError) {
      validationStatus = 'rejected';
      rejectionReason = analysisError instanceof Error ? analysisError.message : 'Invalid input';

      const rejectedPrompt: RefinedPrompt = {
        version: 1,
        coreIntent: '',
        functionalRequirements: [],
        technicalConstraints: {},
        expectedDeliverables: [],
        assumptions: [],
        ambiguities: [],
        inputAssets: assets || [],
        validationStatus,
        rejectionReason,
      };

      await supabase.from('prompt_refinements').insert({
        prompt_id: promptId,
        version: 1,
        validation_status: validationStatus,
        rejection_reason: rejectionReason,
        full_output: rejectedPrompt,
      });

      await supabase
        .from('prompts')
        .update({ status: 'failed' })
        .eq('id', promptId);

      return new Response(
        JSON.stringify({ success: false, error: rejectionReason }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  } catch (error) {
    console.error('Error in refine-prompt function:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});