import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import swaggerJsdoc from 'swagger-jsdoc';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const packageJson = JSON.parse(
  readFileSync(path.join(__dirname, '../../package.json'), 'utf-8'),
) as { version: string };

const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Loan Management System API',
      version: packageJson.version,
      description:
        'REST API for borrower loan applications, operations workflows, payments, and admin dashboards.',
    },
    servers: [{ url: 'http://localhost:5000', description: 'Local development' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        ApiSuccess: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string' },
            data: {},
          },
        },
        ApiError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['name', 'email', 'password'],
          properties: {
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            password: { type: 'string', minLength: 8 },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            token: { type: 'string' },
            user: { type: 'object' },
          },
        },
        BorrowerProfileRequest: {
          type: 'object',
          required: ['fullName', 'pan', 'dob', 'monthlySalary', 'employmentMode'],
          properties: {
            fullName: { type: 'string' },
            pan: { type: 'string' },
            dob: { type: 'string', format: 'date' },
            monthlySalary: { type: 'number' },
            employmentMode: {
              type: 'string',
              enum: ['SALARIED', 'SELF_EMPLOYED', 'UNEMPLOYED'],
            },
          },
        },
        LoanApplicationRequest: {
          type: 'object',
          required: ['amount', 'tenureDays'],
          properties: {
            amount: { type: 'number' },
            tenureDays: { type: 'number' },
          },
        },
        RejectLoanRequest: {
          type: 'object',
          required: ['rejectionReason'],
          properties: {
            rejectionReason: { type: 'string' },
          },
        },
        PaymentRequest: {
          type: 'object',
          required: ['loanId', 'utrNumber', 'amount', 'paymentDate'],
          properties: {
            loanId: { type: 'string' },
            utrNumber: { type: 'string' },
            amount: { type: 'number' },
            paymentDate: { type: 'string', format: 'date' },
          },
        },
        CreateStaffUserRequest: {
          type: 'object',
          required: ['name', 'email', 'password', 'role'],
          properties: {
            name: { type: 'string' },
            email: { type: 'string' },
            password: { type: 'string' },
            role: {
              type: 'string',
              enum: ['SALES', 'SANCTION', 'DISBURSEMENT', 'COLLECTION'],
            },
          },
        },
        UpdateStaffUserRequest: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            role: { type: 'string' },
            isActive: { type: 'boolean' },
          },
        },
        HealthResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'ok' },
            service: { type: 'string', example: 'loan-management-system' },
            version: { type: 'string' },
            environment: { type: 'string' },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
  },
  apis: [path.join(process.cwd(), 'src/docs/paths/*.yaml')],
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);

export function getHealthMeta() {
  return {
    service: 'loan-management-system',
    version: packageJson.version,
  };
}
