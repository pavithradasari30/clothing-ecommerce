<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Ecommerce Backend API - Copilot Instructions

## Project Overview
This is a NestJS-based ecommerce backend API with TypeScript and MongoDB. The project follows NestJS best practices with modular architecture.

## Architecture Guidelines
- Use modular structure with feature-based organization
- Each module should have its own controller, service, schema, and DTOs
- Keep business logic in services, not controllers
- Use dependency injection throughout

## Code Standards
- Follow TypeScript strict mode
- Use proper type annotations for all variables and functions
- Apply class-validator decorators for input validation
- Use DTOs (Data Transfer Objects) for request/response payloads
- Implement proper error handling and HTTP status codes

## Authentication
- Use JWT-based authentication with Passport.js
- Protect endpoints with JwtAuthGuard
- Store JWT secret in environment variables
- Include bearer token in Authorization header for protected routes

## Database
- Use Mongoose for MongoDB ORM
- Define schemas with proper decorators (@Schema, @Prop)
- Use proper indexes for frequently queried fields
- Follow MongoDB naming conventions

## Module Structure
Each feature module should contain:
- `schemas/` - Mongoose schemas
- `dto/` - Data Transfer Objects for validation
- `*.controller.ts` - HTTP endpoint handlers
- `*.service.ts` - Business logic
- `*.module.ts` - Module configuration

## Best Practices
- Always use dependency injection
- Keep controllers thin, move logic to services
- Implement comprehensive error handling
- Use environment variables for configuration
- Add timestamps (createdAt, updatedAt) to data models
- Validate all inputs using class-validator
- Use HTTP status codes appropriately
- Implement rate limiting for API endpoints

## Testing
- Write unit tests for services
- Write integration tests for controllers
- Use Jest for testing framework
- Maintain test coverage above 80%
