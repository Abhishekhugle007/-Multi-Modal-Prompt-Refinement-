# Multi-Modal Prompt Refinement System

## Overview

A web-based system that accepts multi-modal inputs (text, images, documents, or combinations) and refines them into standardized, structured prompts suitable for downstream AI processing.

## Architecture

### Frontend (React + TypeScript)
- **FileUpload Component**: Handles multi-modal file uploads with drag-and-drop support
- **RefinementResults Component**: Displays structured output with visual formatting
- **Main App**: Orchestrates user input, file uploads, and API communication

### Backend (Supabase)
- **Database**: PostgreSQL with tables for prompts, assets, and refinements
- **Storage**: File storage bucket for uploaded assets
- **Edge Functions**: Serverless function for prompt refinement logic

### Database Schema

#### `prompts` Table
Stores original user submissions
- `id`: Unique identifier
- `text_input`: Plain text description
- `status`: Processing status (pending, processing, completed, failed)
- `created_at`, `updated_at`: Timestamps

#### `prompt_assets` Table
References to uploaded files
- `id`: Unique identifier
- `prompt_id`: Foreign key to prompts
- `asset_type`: Type (image, pdf, document, other)
- `file_name`, `file_path`: File information
- `file_size`, `mime_type`: File metadata

#### `prompt_refinements` Table
Structured refinement output
- `id`: Unique identifier
- `prompt_id`: Foreign key to prompts
- `version`: Refinement version number
- `core_intent`: Extracted core purpose
- `functional_requirements`: JSON array of requirements with priorities
- `technical_constraints`: JSON object with platform, performance, security, integrations
- `expected_deliverables`: JSON array of expected outputs
- `assumptions`: JSON array of assumptions made
- `ambiguities`: JSON array of questions/clarifications
- `validation_status`: complete, partial, or rejected
- `rejection_reason`: Reason if rejected
- `full_output`: Complete JSON output

## Standardized Output Template

```json
{
  "version": 1,
  "coreIntent": "Main purpose extracted from input",
  "functionalRequirements": [
    {
      "id": "req-1",
      "description": "Specific requirement",
      "priority": "high|medium|low"
    }
  ],
  "technicalConstraints": {
    "platform": ["web", "mobile"],
    "performance": ["real-time requirement mentioned"],
    "security": ["authentication consideration required"],
    "integrations": ["api", "database"]
  },
  "expectedDeliverables": [
    "Working Prototype",
    "Source Code",
    "Documentation"
  ],
  "assumptions": [
    "No user authentication required",
    "Desktop-first design"
  ],
  "ambiguities": [
    "Who is the target user?",
    "What platform should this be built for?"
  ],
  "inputAssets": [
    {
      "type": "image",
      "fileName": "mockup.png"
    }
  ],
  "validationStatus": "complete|partial|rejected",
  "rejectionReason": "Optional error message if rejected"
}
```

## Refinement Logic

### Text Analysis
The system analyzes text input to extract:

1. **Core Intent**: Primary goal identified from action verbs and key phrases
2. **Functional Requirements**: Extracted from modal verbs (must, should, could) and action words
3. **Technical Constraints**: Detected from technology keywords and performance indicators
4. **Expected Deliverables**: Inferred from project scope and mentions of outputs
5. **Assumptions**: Generated when information is missing or unclear
6. **Ambiguities**: Questions raised when requirements need clarification

### Validation Rules

- **Spam Detection**: Rejects inputs with joke keywords or very short text
- **Complete Status**: All major fields populated, minimal ambiguities
- **Partial Status**: Some requirements missing or many clarification questions
- **Rejected Status**: Input is spam, irrelevant, or non-task-based

### Priority Assignment

Requirements are prioritized based on language:
- **High Priority**: Contains "must", "should", "need to", "required to"
- **Medium Priority**: Contains "allow", "enable", "support", "provide"
- **Low Priority**: Contains "could", "might", "optional"

## Sample Inputs and Expected Outputs

### Example 1: E-Commerce Platform

**Input Text:**
```
Build a web-based e-commerce platform with user authentication, product catalog,
shopping cart, and secure payment processing using Stripe. The system must support
real-time inventory updates and should provide an admin dashboard for managing products.
It needs to be mobile responsive and integrate with third-party shipping APIs.
```

**Expected Output:**
- **Core Intent**: Build e-commerce platform with authentication and payment
- **Functional Requirements**:
  - HIGH: User authentication, secure payment processing, real-time inventory
  - MEDIUM: Product catalog, shopping cart, admin dashboard, mobile responsive
- **Technical Constraints**:
  - Platform: web, mobile, responsive
  - Security: secure, authentication
  - Integrations: stripe, payment, api
- **Deliverables**: User Interface, Backend API, Database Schema, Documentation
- **Validation Status**: complete

### Example 2: Task Management App

**Input Text:**
```
Create a task management system where users can create, edit, and delete tasks.
Tasks should have priorities and due dates. The app should send notifications.
```

**Expected Output:**
- **Core Intent**: Create task management system
- **Functional Requirements**:
  - MEDIUM: Create, edit, delete tasks with priorities and due dates
  - MEDIUM: Send notifications
- **Ambiguities**:
  - "What platform should this be built for?"
  - "What type of notifications (email, push, in-app)?"
  - "Should users be able to collaborate on tasks?"
- **Validation Status**: partial (due to ambiguities)

### Example 3: Simple Landing Page

**Input Text:**
```
Need a landing page with contact form
```

**Expected Output:**
- **Core Intent**: Need a landing page with contact form
- **Functional Requirements**:
  - HIGH: Landing page with contact form
- **Assumptions**:
  - "No user authentication required"
  - "Desktop-first design"
  - "Minimal data persistence required"
- **Ambiguities**:
  - "What are the complete functional requirements?"
  - "Who is the target user/audience?"
  - "What platform(s) should this be built for?"
- **Validation Status**: partial

### Example 4: Rejected Input

**Input Text:**
```
lol test
```

**Expected Output:**
- **Validation Status**: rejected
- **Rejection Reason**: "Input appears to be irrelevant or spam"

### Example 5: Complex Analytics Dashboard

**Input Text:**
```
Build a real-time analytics dashboard for monitoring server performance metrics.
Must display CPU usage, memory consumption, network traffic, and disk I/O.
Should support multiple servers simultaneously with WebSocket connections for
live updates. Require role-based access control for admin and viewer roles.
The system must be highly scalable and handle thousands of concurrent connections.
Need data retention for 30 days with export functionality to CSV and PDF.
```

**Expected Output:**
- **Core Intent**: Build real-time analytics dashboard for server performance
- **Functional Requirements**:
  - HIGH: Display performance metrics, role-based access control, highly scalable
  - MEDIUM: Support multiple servers, WebSocket live updates, data retention, export functionality
- **Technical Constraints**:
  - Platform: web
  - Performance: real-time, scalable
  - Security: role-based access control
  - Integrations: websocket
- **Deliverables**: User Interface, Backend API, Database Schema, Real-time Service, Documentation
- **Validation Status**: complete

## Design Decisions

### Modular Architecture
The system is organized into clear, single-responsibility modules:
- Separate components for file upload and results display
- Dedicated edge function for refinement logic
- Type definitions isolated in separate file
- Database schema with proper relationships and indexes

### Intermediate Representation
Multi-modal inputs are merged into a unified structure:
- Text input is analyzed for semantic content
- File metadata is preserved and referenced
- All information flows through a single refinement pipeline

### Information Prioritization
Requirements are automatically prioritized based on:
- Modal verb strength (must > should > could)
- Action word importance (create, build, support)
- Keyword frequency and context

### Validation Strategy
Three-tier validation approach:
1. **Input Validation**: Check for spam, minimum content requirements
2. **Completeness Check**: Assess if sufficient information is provided
3. **Quality Assessment**: Determine if output meets minimum standards

### No Hallucination Policy
The system never invents or assumes data that isn't present:
- Explicit assumptions section for transparent inference
- Ambiguities section for missing information
- Partial status when requirements are incomplete

## Usage Instructions

1. **Enter Text Description**: Provide a detailed description of what you want to build
2. **Upload Files (Optional)**: Add images, PDFs, or documents for additional context
3. **Click "Refine Prompt"**: System processes inputs and generates structured output
4. **Review Results**: Examine the refinement with color-coded sections
5. **Copy JSON**: Use the structured output for downstream AI processing
6. **Create New**: Start another refinement

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Supabase (PostgreSQL, Edge Functions, Storage)
- **Icons**: Lucide React
- **Deployment**: Static hosting with serverless functions

## Security Considerations

- Row Level Security (RLS) enabled on all database tables
- Public access for demo purposes (can be restricted with authentication)
- File uploads scoped to specific buckets
- Input validation to prevent spam and malicious content
- No execution of user-provided code
- Secure environment variables for API keys

## Future Enhancements

1. **Advanced OCR**: Extract text from images using OCR services
2. **Document Parsing**: Parse PDF and Word documents for content analysis
3. **AI Integration**: Use LLM APIs for more sophisticated analysis
4. **Template Library**: Pre-defined templates for common use cases
5. **Collaboration**: Multi-user access with sharing and versioning
6. **Export Formats**: Additional export options (Markdown, YAML)
7. **History**: View and reuse previous refinements
8. **Analytics**: Track refinement patterns and common requirements

## Troubleshooting

### "Please provide text input or upload files"
- Ensure at least text input is provided before submitting

### "Input appears to be irrelevant or spam"
- Input is too short or contains spam keywords
- Provide a more detailed, task-focused description

### "Failed to refine prompt"
- Check console for detailed error messages
- Verify Supabase connection and environment variables
- Ensure edge function is deployed correctly

### No results displayed
- Check browser console for JavaScript errors
- Verify network requests in DevTools
- Confirm database tables and policies are set up correctly
