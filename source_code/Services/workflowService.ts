import { Workflow } from '@/entities/Workflow';
import { WorkflowStep } from '@/entities/WorkflowStep';
import { User } from '@/entities/User';

type WorkflowStepTemplate = {
    name: string;
    description: string;
    requiredRole: 'admin' | 'Driver' | 'Supervisor' | 'HROfficer' | 'FinanceOfficer' | 'FleetManager';
    isOptional?: boolean;
    autoComplete?: boolean;
    daysToComplete?: number;
};

export const getWorkflowStepsForType = (type: string): WorkflowStepTemplate[] => {
    switch (type) {
        case 'Driver Onboarding':
            return [
                { name: 'Document Collection', description: 'Collect all required documents from driver (License, Iqama, Visa, etc.)', requiredRole: 'HROfficer', daysToComplete: 3 },
                { name: 'Document Verification', description: 'Verify authenticity of submitted documents', requiredRole: 'HROfficer', daysToComplete: 2 },
                { name: 'Background Check', description: 'Conduct background verification and reference checks', requiredRole: 'HROfficer', daysToComplete: 5 },
                { name: 'Medical Examination', description: 'Complete medical fitness examination', requiredRole: 'HROfficer', daysToComplete: 3 },
                { name: 'Training Assignment', description: 'Assign mandatory training programs and safety courses', requiredRole: 'Supervisor', daysToComplete: 7 },
                { name: 'System Setup', description: 'Create system accounts, delivery platform IDs, and access permissions', requiredRole: 'admin', daysToComplete: 1 },
                { name: 'Vehicle Assignment', description: 'Assign vehicle to driver based on availability and requirements', requiredRole: 'FleetManager', daysToComplete: 2 },
                { name: 'Accommodation Assignment', description: 'Assign accommodation bed if needed', requiredRole: 'HROfficer', daysToComplete: 2, isOptional: true },
                { name: 'Final Approval', description: 'Final approval and activation of driver status', requiredRole: 'admin', daysToComplete: 1 }
            ];

        case 'Vehicle Maintenance':
            return [
                { name: 'Maintenance Request', description: 'Submit maintenance request with issue details', requiredRole: 'Driver', daysToComplete: 1 },
                { name: 'Initial Inspection', description: 'Inspect vehicle condition and assess maintenance needs', requiredRole: 'FleetManager', daysToComplete: 1 },
                { name: 'Cost Estimation', description: 'Get cost estimates from service providers', requiredRole: 'FleetManager', daysToComplete: 2 },
                { name: 'Approval', description: 'Approve maintenance work and budget', requiredRole: 'admin', daysToComplete: 1 },
                { name: 'Service Scheduling', description: 'Schedule maintenance service with approved provider', requiredRole: 'FleetManager', daysToComplete: 1 },
                { name: 'Maintenance Work', description: 'Perform maintenance work and repairs', requiredRole: 'FleetManager', daysToComplete: 5 },
                { name: 'Quality Check', description: 'Verify maintenance completion and quality', requiredRole: 'FleetManager', daysToComplete: 1 },
                { name: 'Documentation', description: 'Update maintenance records and documentation', requiredRole: 'FleetManager', daysToComplete: 1 },
                { name: 'Vehicle Return', description: 'Return vehicle to active service', requiredRole: 'FleetManager', daysToComplete: 1 }
            ];

        case 'Leave Approval':
            return [
                { name: 'Leave Request Submission', description: 'Supervisor submits leave request for driver', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Coverage Planning', description: 'Plan work coverage during leave period', requiredRole: 'Supervisor', daysToComplete: 2 },
                { name: 'HR Policy Review', description: 'HR department reviews the request against company policy', requiredRole: 'HROfficer', daysToComplete: 2 },
                { name: 'Leave Balance Check', description: 'Verify available leave balance and entitlements', requiredRole: 'HROfficer', daysToComplete: 1 },
                { name: 'Final Approval', description: 'Final approval and system update', requiredRole: 'HROfficer', daysToComplete: 1 },
                { name: 'Notification', description: 'Notify all stakeholders of approved leave', requiredRole: 'HROfficer', daysToComplete: 1, autoComplete: true }
            ];

        case 'Loan Processing':
            return [
                { name: 'Loan Request Submission', description: 'Supervisor submits loan request for driver', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Eligibility Assessment', description: 'Assess driver eligibility based on employment history and salary', requiredRole: 'FinanceOfficer', daysToComplete: 2 },
                { name: 'Document Review', description: 'Review loan documents and supporting materials', requiredRole: 'FinanceOfficer', daysToComplete: 2 },
                { name: 'Credit Check', description: 'Perform credit and financial background check', requiredRole: 'FinanceOfficer', daysToComplete: 3 },
                { name: 'Risk Assessment', description: 'Assess loan risk and repayment capacity', requiredRole: 'FinanceOfficer', daysToComplete: 2 },
                { name: 'Approval Decision', description: 'Final decision on the loan application', requiredRole: 'admin', daysToComplete: 2 },
                { name: 'Loan Agreement', description: 'Prepare and sign loan agreement documents', requiredRole: 'FinanceOfficer', daysToComplete: 2 },
                { name: 'Loan Disbursement', description: 'Disburse the approved loan amount', requiredRole: 'FinanceOfficer', daysToComplete: 1 },
                { name: 'Repayment Setup', description: 'Setup automatic repayment deductions', requiredRole: 'FinanceOfficer', daysToComplete: 1 }
            ];

        case 'Expense Approval':
            return [
                { name: 'Expense Submission', description: 'User submits an expense claim with receipts', requiredRole: 'Driver', daysToComplete: 1 },
                { name: 'Receipt Verification', description: 'Verify receipts and expense documentation', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Policy Compliance Check', description: 'Check expense against company policy and limits', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Supervisor Approval', description: 'Immediate supervisor reviews and approves the expense', requiredRole: 'Supervisor', daysToComplete: 2 },
                { name: 'Finance Review', description: 'Finance department reviews for accuracy and compliance', requiredRole: 'FinanceOfficer', daysToComplete: 2 },
                { name: 'Payment Processing', description: 'Process reimbursement payment', requiredRole: 'FinanceOfficer', daysToComplete: 3 },
                { name: 'Record Update', description: 'Update financial records and expense tracking', requiredRole: 'FinanceOfficer', daysToComplete: 1, autoComplete: true }
            ];

        case 'Facility Issue Resolution':
            return [
                { name: 'Issue Reported', description: 'A facility issue is reported by a user', requiredRole: 'Driver', daysToComplete: 1 },
                { name: 'Issue Assessment', description: 'Assess the severity and urgency of the issue', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Resource Planning', description: 'Plan required resources and materials', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Vendor Selection', description: 'Select appropriate vendor or internal team', requiredRole: 'Supervisor', daysToComplete: 2 },
                { name: 'Work Assignment', description: 'Assign technician or team to resolve the issue', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Work in Progress', description: 'The assigned team works on resolving the issue', requiredRole: 'Supervisor', daysToComplete: 5 },
                { name: 'Quality Inspection', description: 'Inspect completed work for quality and compliance', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Resolution Confirmation', description: 'Confirm that the issue has been resolved', requiredRole: 'Driver', daysToComplete: 1 },
                { name: 'Documentation', description: 'Document resolution and update facility records', requiredRole: 'Supervisor', daysToComplete: 1, autoComplete: true }
            ];

        case 'Performance Review':
            return [
                { name: 'Review Initiation', description: 'Initiate performance review process', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Data Collection', description: 'Collect performance data and metrics', requiredRole: 'Supervisor', daysToComplete: 3 },
                { name: 'Self Assessment', description: 'Driver completes self-assessment form', requiredRole: 'Driver', daysToComplete: 5 },
                { name: 'Supervisor Evaluation', description: 'Supervisor evaluates driver performance', requiredRole: 'Supervisor', daysToComplete: 3 },
                { name: 'Goal Setting', description: 'Set goals and development plans', requiredRole: 'Supervisor', daysToComplete: 2 },
                { name: 'HR Review', description: 'HR reviews evaluation and recommendations', requiredRole: 'HROfficer', daysToComplete: 2 },
                { name: 'Final Meeting', description: 'Conduct final review meeting with driver', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Documentation', description: 'Finalize and file performance review documentation', requiredRole: 'HROfficer', daysToComplete: 1 }
            ];

        case 'Document Renewal':
            return [
                { name: 'Expiry Notification', description: 'System notifies of upcoming document expiry', requiredRole: 'admin', daysToComplete: 1, autoComplete: true },
                { name: 'Renewal Initiation', description: 'Initiate document renewal process', requiredRole: 'HROfficer', daysToComplete: 1 },
                { name: 'Application Preparation', description: 'Prepare renewal application and required documents', requiredRole: 'HROfficer', daysToComplete: 2 },
                { name: 'Application Submission', description: 'Submit renewal application to relevant authorities', requiredRole: 'HROfficer', daysToComplete: 1 },
                { name: 'Follow-up', description: 'Follow up on application status', requiredRole: 'HROfficer', daysToComplete: 7 },
                { name: 'Document Collection', description: 'Collect renewed documents', requiredRole: 'HROfficer', daysToComplete: 1 },
                { name: 'System Update', description: 'Update system with new document details', requiredRole: 'HROfficer', daysToComplete: 1 },
                { name: 'Notification', description: 'Notify driver and stakeholders of renewal completion', requiredRole: 'HROfficer', daysToComplete: 1, autoComplete: true }
            ];

        case 'Incident Management':
            return [
                { name: 'Incident Report', description: 'Report incident with full details', requiredRole: 'Driver', daysToComplete: 1 },
                { name: 'Initial Assessment', description: 'Assess incident severity and immediate actions needed', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Safety Measures', description: 'Implement immediate safety measures if required', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Investigation', description: 'Conduct thorough incident investigation', requiredRole: 'Supervisor', daysToComplete: 5 },
                { name: 'Insurance Notification', description: 'Notify insurance company if applicable', requiredRole: 'admin', daysToComplete: 1 },
                { name: 'Corrective Actions', description: 'Implement corrective and preventive actions', requiredRole: 'Supervisor', daysToComplete: 7 },
                { name: 'Documentation', description: 'Complete incident documentation and reporting', requiredRole: 'HROfficer', daysToComplete: 2 },
                { name: 'Closure', description: 'Close incident after all actions completed', requiredRole: 'admin', daysToComplete: 1 }
            ];

        case 'Asset Transfer':
            return [
                { name: 'Transfer Request', description: 'Submit asset transfer request', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Asset Inspection', description: 'Inspect asset condition before transfer', requiredRole: 'FleetManager', daysToComplete: 1 },
                { name: 'Transfer Approval', description: 'Approve asset transfer request', requiredRole: 'admin', daysToComplete: 2 },
                { name: 'Documentation Preparation', description: 'Prepare transfer documentation', requiredRole: 'FleetManager', daysToComplete: 1 },
                { name: 'Physical Transfer', description: 'Execute physical transfer of asset', requiredRole: 'FleetManager', daysToComplete: 1 },
                { name: 'System Update', description: 'Update system records with new asset assignment', requiredRole: 'FleetManager', daysToComplete: 1 },
                { name: 'Confirmation', description: 'Confirm transfer completion with all parties', requiredRole: 'FleetManager', daysToComplete: 1 }
            ];

        case 'COD Settlement':
            return [
                { name: 'Initiate Settlement', description: 'Driver or Supervisor initiates COD settlement process', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'Verify Amounts', description: 'Finance officer verifies collected amounts against records', requiredRole: 'FinanceOfficer', daysToComplete: 2 },
                { name: 'Cash Deposit Confirmation', description: 'Confirm cash has been deposited', requiredRole: 'FinanceOfficer', daysToComplete: 1 },
                { name: 'System Update', description: 'Update COD logs to "Settled" status', requiredRole: 'FinanceOfficer', daysToComplete: 1, autoComplete: true }
            ];

        case 'Salary Processing':
            return [
                { name: 'Calculate Salary', description: 'Calculate base salary, bonuses, and deductions for the pay period', requiredRole: 'HROfficer', daysToComplete: 2 },
                { name: 'Review & Approve', description: 'Finance Officer reviews and approves the salary calculation', requiredRole: 'FinanceOfficer', daysToComplete: 1 },
                { name: 'Process Payment', description: 'Process the salary payment to the driver', requiredRole: 'FinanceOfficer', daysToComplete: 2 },
                { name: 'Update Records', description: 'Update salary record to "Paid"', requiredRole: 'FinanceOfficer', daysToComplete: 1, autoComplete: true }
            ];

        case 'Warning Issuance':
            return [
                { name: 'Issue Warning', description: 'Supervisor issues a warning with a clear reason', requiredRole: 'Supervisor', daysToComplete: 1 },
                { name: 'HR Review', description: 'HR reviews the warning for fairness and documentation', requiredRole: 'HROfficer', daysToComplete: 1 },
                { name: 'Driver Acknowledgment', description: 'Driver acknowledges receipt of the warning', requiredRole: 'Driver', daysToComplete: 2 },
                { name: 'File Record', description: 'File the warning in the driver\'s official record', requiredRole: 'HROfficer', daysToComplete: 1, autoComplete: true }
            ];

        default:
            return [
                { name: 'Initial Step', description: 'First step of the workflow', requiredRole: 'admin', daysToComplete: 1 },
                { name: 'Review', description: 'Review and approve', requiredRole: 'Supervisor', daysToComplete: 2 },
                { name: 'Completion', description: 'Complete the workflow', requiredRole: 'admin', daysToComplete: 1 }
            ];
    }
};

interface InitiateWorkflowParams {
    name: string;
    type: 'Driver Onboarding' | 'Vehicle Maintenance' | 'Leave Approval' | 'Loan Processing' | 'Expense Approval' | 'Facility Issue Resolution' | 'Performance Review' | 'Document Renewal' | 'Incident Management' | 'Asset Transfer' | 'COD Settlement' | 'Salary Processing' | 'Warning Issuance';
    priority?: 'Low' | 'Medium' | 'High' | 'Critical';
    initiatedById: string;
    assignedToId?: string;
    relatedEntityType: 'Driver' | 'Vehicle' | 'LeaveRequest' | 'LoanRequest' | 'Expense' | 'FacilitiesLog' | 'Accommodation';
    relatedEntityId: string;
    dueDate?: string;
    notes?: string;
}

export const initiateWorkflow = async (params: InitiateWorkflowParams) => {
    const steps = getWorkflowStepsForType(params.type);

    // Auto-assign to appropriate role if not specified
    let assignedToId = params.assignedToId;
    if (!assignedToId) {
        const firstStepRole = steps[0]?.requiredRole;
        if (firstStepRole && firstStepRole !== 'admin') {
            try {
                const users = await User.filter({ role: firstStepRole });
                if (users.length > 0) {
                    assignedToId = users[0].id;
                }
            } catch (error) {
                console.warn(`Could not find user with role ${firstStepRole}`);
            }
        }
    }

    // Calculate due date if not provided
    let dueDate = params.dueDate;
    if (!dueDate) {
        const totalDays = steps.reduce((sum, step) => sum + (step.daysToComplete || 1), 0);
        const dueDateObj = new Date();
        dueDateObj.setDate(dueDateObj.getDate() + totalDays);
        dueDate = dueDateObj.toISOString().split('T')[0];
    }

    const workflow = await Workflow.create({
        ...params,
        assignedToId: assignedToId || params.initiatedById,
        dueDate,
        status: 'Active',
        currentStep: 1,
        totalSteps: steps.length,
    });

    // Create workflow steps with calculated due dates
    let currentDate = new Date();
    for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        const stepDueDate = new Date(currentDate);
        stepDueDate.setDate(stepDueDate.getDate() + (step.daysToComplete || 1));

        await WorkflowStep.create({
            workflowId: workflow.id,
            stepNumber: i + 1,
            name: step.name,
            description: step.description,
            requiredRole: step.requiredRole,
            status: i === 0 ? 'In Progress' : 'Pending',
            assignedToId: assignedToId || params.initiatedById,
            dueDate: stepDueDate.toISOString().split('T')[0],
            isOptional: step.isOptional || false,
            autoComplete: step.autoComplete || false,
        });

        currentDate = stepDueDate;
    }

    return workflow;
};

export const completeWorkflowStep = async (stepId: string, completedById: string, comments?: string) => {
    const step = await WorkflowStep.get(stepId);
    const workflow = await Workflow.get(step.workflowId);

    // Update current step
    await WorkflowStep.update(stepId, {
        status: 'Completed',
        completedDate: new Date().toISOString(),
        completedById,
        comments: comments || step.comments,
    });

    // Check if this was the last step
    const allSteps = await WorkflowStep.filter({ workflowId: workflow.id }, "stepNumber:asc");
    const completedSteps = allSteps.filter(s => s.status === 'Completed' || s.id === stepId);

    if (completedSteps.length === workflow.totalSteps) {
        // Complete the workflow
        await Workflow.update(workflow.id, {
            status: 'Completed',
            completedDate: new Date().toISOString(),
            currentStep: workflow.totalSteps,
        });
    } else {
        // Move to next step
        const nextStep = allSteps.find(s => s.stepNumber === step.stepNumber + 1);
        if (nextStep) {
            await WorkflowStep.update(nextStep.id, {
                status: 'In Progress',
                startedDate: new Date().toISOString(),
            });

            await Workflow.update(workflow.id, {
                currentStep: nextStep.stepNumber,
            });
        }
    }

    return workflow;
};

export const assignWorkflowStep = async (stepId: string, assignedToId: string) => {
    return await WorkflowStep.update(stepId, {
        assignedToId,
    });
};

export const getWorkflowsByUser = async (userId: string) => {
    const workflows = await Workflow.filter({ assignedToId: userId }, "createdAt:desc");
    return workflows;
};

export const getOverdueWorkflows = async () => {
    const today = new Date().toISOString().split('T')[0];
    const workflows = await Workflow.filter({
        status: 'Active',
        dueDate: { $lt: today }
    }, "dueDate:asc");
    return workflows;
};